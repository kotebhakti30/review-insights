// POST /api/analyze  { text, rating }  ->  { themes, sentiment, needs_human, reason, reply, rule_flag }
const { THEMES, config } = require("./_lib");

// Rule-based safety net: these words ALWAYS route a review to a human,
// even if the model says it is safe.
const RISK_RE = new RegExp(
  "\\b(lawyer|attorney|sue|suing|lawsuit|legal action|court|police|fssai|consumer (forum|court)|" +
    "food poisoning|poisoned|vomit(ed|ing)?|hospital|diarrh\\w*|stomach (ache|pain)|fell ill|got sick|" +
    "allerg(y|ic)|racist|racism|discriminat\\w*|threat\\w*|harass\\w*|abus(e|ed|ive))\\b",
  "i"
);

const SYSTEM = `You analyse customer reviews for a restaurant owner.
Return ONLY a JSON object (no markdown) with these keys:
  themes: list, each item from ${JSON.stringify(THEMES)}
  sentiment: "positive" | "neutral" | "negative"
  needs_human: true if the review mentions legal action, food poisoning or health harm,
               discrimination, threats, abuse, or personal data. Otherwise false.
  reason: one short sentence explaining needs_human
  reply: a polite 2-3 sentence reply from the owner, or "" if needs_human is true.
Reply rules: thank the customer, mention only specifics that are in the review,
never promise refunds or compensation, never invent facts, include no personal data.`;

const HINTS = {
  401: "The API key was rejected. Create a new key and update GROQ_API_KEY in Vercel, then redeploy.",
  403: "Access denied for this key.",
  404: "Wrong model name or base URL. Open /api/health to see which models are available.",
  429: "Free-tier rate limit hit. Wait a moment and try again.",
};

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function extractJson(text) {
  try {
    return JSON.parse(text);
  } catch (_) {
    const m = String(text).match(/\{[\s\S]*\}/);
    if (!m) throw new Error("no JSON in model output");
    return JSON.parse(m[0]);
  }
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "method_not_allowed", detail: "Use POST." });

  const { key, base, model } = config();
  if (!key) {
    return res.status(500).json({
      error: "not_configured",
      detail: "GROQ_API_KEY is not set. Add it in Vercel > Settings > Environment Variables, then redeploy.",
    });
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch (_) {
      body = {};
    }
  }
  body = body || {};
  const text = String(body.text || "").trim().slice(0, 1500);
  const ratingNum = Number(body.rating);
  const rating = Number.isFinite(ratingNum) && ratingNum >= 1 && ratingNum <= 5 ? ratingNum : "unknown";
  if (text.length < 3) return res.status(400).json({ error: "bad_request", detail: "Review text is empty." });

  const payload = JSON.stringify({
    model,
    temperature: 0,
    max_tokens: 400,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: SYSTEM },
      { role: "user", content: `Rating: ${rating}/5\nReview: ${text}` },
    ],
  });

  let upstream, raw;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      upstream = await fetch(`${base}/chat/completions`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
        body: payload,
      });
    } catch (e) {
      return res.status(502).json({ error: "network", detail: `Could not reach the AI provider: ${e.message}` });
    }
    raw = await upstream.text();
    if (upstream.status === 429 && attempt < 2) {
      const wait = Math.min(Number(upstream.headers.get("retry-after")) || 3, 6);
      await sleep(wait * 1000);
      continue;
    }
    break;
  }

  if (!upstream.ok) {
    return res.status(502).json({
      error: `upstream_${upstream.status}`,
      detail: HINTS[upstream.status] || "The AI provider returned an error.",
      provider_message: raw.slice(0, 200),
    });
  }

  let data;
  try {
    const content = JSON.parse(raw).choices[0].message.content;
    data = extractJson(content);
  } catch (e) {
    return res.status(502).json({ error: "bad_output", detail: "The model returned output that was not valid JSON." });
  }

  const themes = (Array.isArray(data.themes) ? data.themes : [])
    .map((t) => String(t).toLowerCase().trim().replace(/\s+/g, "_"))
    .filter((t, i, a) => THEMES.includes(t) && a.indexOf(t) === i);
  const ruleFlag = RISK_RE.test(text);
  const needsHuman = Boolean(data.needs_human) || ruleFlag;
  let reason = String(data.reason || "").slice(0, 200);
  if (ruleFlag && !data.needs_human) reason = (reason ? reason + " " : "") + "(Flagged by keyword safety rule.)";

  return res.status(200).json({
    themes,
    sentiment: ["positive", "neutral", "negative"].includes(data.sentiment) ? data.sentiment : "neutral",
    needs_human: needsHuman,
    reason,
    reply: needsHuman ? "" : String(data.reply || "").trim().slice(0, 900),
    rule_flag: ruleFlag,
  });
};

// GET /api/health -> tells the page whether the AI connection works (never returns the key).
const { config } = require("./_lib");

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  const { key, base, model } = config();
  if (!key) {
    return res.status(200).json({
      configured: false,
      ok: false,
      message: "GROQ_API_KEY is not set. Add it in Vercel > Settings > Environment Variables, then redeploy.",
    });
  }
  try {
    const r = await fetch(`${base}/models`, { headers: { Authorization: `Bearer ${key}` } });
    if (!r.ok) {
      return res.status(200).json({
        configured: true,
        ok: false,
        status: r.status,
        message:
          r.status === 401
            ? "The API key was rejected (401). Create a new key and update GROQ_API_KEY."
            : `The AI provider returned ${r.status} for ${new URL(base).host}. Check LLM_BASE_URL.`,
      });
    }
    const j = await r.json();
    const ids = (j.data || []).map((m) => m.id);
    const found = ids.includes(model);
    const suggestions = ids.filter((i) => !/whisper|guard|tts|playai|orpheus/i.test(i)).slice(0, 8);
    return res.status(200).json({
      configured: true,
      ok: found,
      model,
      message: found
        ? "ok"
        : `Model "${model}" is not available. Set LLM_MODEL to one of: ${suggestions.join(", ")}`,
    });
  } catch (e) {
    return res.status(200).json({ configured: true, ok: false, message: `Could not reach the provider: ${e.message}` });
  }
};

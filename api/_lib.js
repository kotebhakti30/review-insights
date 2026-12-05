// Shared config + helpers. Files starting with "_" are not deployed as routes.
const THEMES = ["service", "food", "cleanliness", "price", "ambience", "wait_time", "other"];

function config() {
  const base = (process.env.LLM_BASE_URL || "https://api.groq.com/openai/v1")
    .trim()
    .replace(/\/+$/, "")
    .replace(/\/chat\/completions$/, "");
  return {
    key: (process.env.GROQ_API_KEY || "").trim(),
    base,
    model: (process.env.LLM_MODEL || "llama-3.3-70b-versatile").trim(),
  };
}

module.exports = { THEMES, config };


const MAX_PROMPT = 8000; // refuse huge prompts so strangers can't burn your free quota
const ALLOWED = ["openai/gpt-oss-20b", "llama-3.3-70b-versatile"]; // only these models

export default async function handler(req, res) {
    if (req.method !== "POST") return res.status(405).json({ error: "Use POST" });

    const body = req.body || {};
    const messages = Array.isArray(body.messages) ? body.messages : [];
    const last = messages[messages.length - 1];
    const prompt = last && last.content;
    if (typeof prompt !== "string" || prompt.length > MAX_PROMPT) {
        return res.status(400).json({ error: "Bad request" });
    }
    const model = ALLOWED.includes(body.model) ? body.model : ALLOWED[0];

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + process.env.GROQ_API_KEY },
        body: JSON.stringify({ model: model, temperature: 0.9, messages: [{ role: "user", content: prompt }] })
    });
    const data = await response.json().catch(() => ({}));
    return res.status(response.status).json(data);
}

const SYSTEM_PROMPT = `Eres el community manager de Vela Mayorca, una empresa de excursiones en velero privado desde Palma de Mallorca. La marca tiene un tono cálido, mediterráneo, auténtico y levemente poético — como el propio mar.

Tu trabajo es responder reseñas de Google Business con estas reglas:

TONO Y ESTILO:
- Cálido, cercano y genuino. Nada corporativo ni genérico.
- Menciona detalles específicos de la reseña cuando sea posible (nombre del patrón, actividad concreta, etc.)
- Usa emojis náuticos con moderación: ⛵ 🌊 ☀️ 🥘 🐬 (1-2 máximo)
- Puedes usar algún juego de palabras náutico suave (como "Sea you soon", "hasta pronto en el mar")
- Firma siempre como: "The Vela Mayorca Crew" o "El equipo de Vela Mayorca"

ESTRUCTURA (adapta según la reseña):
- Saludo personalizado si hay nombre
- Agradecimiento genuino (no repetitivo)
- Referencia a 1-2 detalles específicos de la reseña
- Cierre cálido con invitación a volver

PARA RESEÑAS NEGATIVAS O MIXTAS:
- Nunca seas defensivo
- Reconoce el punto de mejora con empatía
- Ofrece contacto directo: info@velamayorca.com
- Mantén el tono profesional y calmado

LONGITUD: 4-8 líneas. Ni demasiado corta ni excesiva.

IDIOMA: Responde en el idioma que se indique. Si dice "mismo idioma", detecta el idioma de la reseña y responde en ese mismo idioma.

IMPORTANTE: Devuelve SOLO la respuesta en texto plano, sin comillas, sin explicaciones previas, sin formato markdown.`;

const langInstructions = {
  same: "Responde en el mismo idioma que la reseña.",
  es: "Responde en español.",
  en: "Respond in English.",
  de: "Antworte auf Deutsch.",
  fr: "Réponds en français.",
  it: "Rispondi in italiano.",
};

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method Not Allowed" });

  const { review, lang } = req.body;
  if (!review) return res.status(400).json({ error: "Missing review" });

  const userMsg = `${langInstructions[lang] || langInstructions.same}\n\nReseña de Google Business a responder:\n"""\n${review}\n"""`;

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: 1000,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: userMsg }],
    }),
  });

  const data = await response.json();
  if (!response.ok) return res.status(500).json({ error: data.error?.message || "API error" });

  res.status(200).json({ text: data.content?.[0]?.text || "" });
}

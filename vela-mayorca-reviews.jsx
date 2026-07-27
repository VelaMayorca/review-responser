import { useState } from "react";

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

function detectSentiment(text) {
  const lower = text.toLowerCase();
  const negWords = ["mal", "bad", "terrible", "horrible", "decepcionante", "disappointing", "worst", "pésimo", "nunca", "never again", "no recomiendo", "schlecht", "enttäuschend"];
  const posWords = ["genial", "increíble", "perfecto", "amazing", "fantastic", "excellent", "wonderful", "best", "great", "fantástico", "maravilloso", "inmejorable", "wunderbar", "ausgezeichnet", "highlight", "spotless", "unforgettable", "incredible"];
  const negCount = negWords.filter(w => lower.includes(w)).length;
  const posCount = posWords.filter(w => lower.includes(w)).length;
  if (negCount > posCount) return "negative";
  if (negCount > 0 && posCount > 0) return "mixed";
  return "positive";
}

const sentimentConfig = {
  positive: { label: "⭐ Positiva", bg: "#e8f5ee", color: "#2e7d5e" },
  negative: { label: "⚠️ Negativa", bg: "#fdecea", color: "#c0392b" },
  mixed:    { label: "〰️ Mixta",   bg: "#fef6e4", color: "#b7860b" },
};

const langOptions = [
  { value: "same", label: "Mismo idioma que la reseña" },
  { value: "es",   label: "Español" },
  { value: "en",   label: "English" },
  { value: "de",   label: "Deutsch" },
  { value: "fr",   label: "Français" },
  { value: "it",   label: "Italiano" },
];

const langInstructions = {
  same: "Responde en el mismo idioma que la reseña.",
  es:   "Responde en español.",
  en:   "Respond in English.",
  de:   "Antworte auf Deutsch.",
  fr:   "Réponds en français.",
  it:   "Rispondi in italiano.",
};

export default function App() {
  const [review, setReview]       = useState("");
  const [lang, setLang]           = useState("same");
  const [loading, setLoading]     = useState(false);
  const [response, setResponse]   = useState("");
  const [sentiment, setSentiment] = useState(null);
  const [error, setError]         = useState("");
  const [copied, setCopied]       = useState(false);

  async function generate() {
    if (!review.trim()) { setError("Por favor, pega el texto de la reseña."); return; }
    setError("");
    setLoading(true);
    setResponse("");
    setSentiment(null);

    const userMsg = `${langInstructions[lang]}\n\nReseña de Google Business a responder:\n"""\n${review}\n"""`;

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: [{ role: "user", content: userMsg }],
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || "Error de API");
      const text = data.content?.[0]?.text || "";
      setResponse(text);
      setSentiment(detectSentiment(review));
    } catch (e) {
      setError("Error al generar: " + e.message);
    } finally {
      setLoading(false);
    }
  }

  function copy() {
    navigator.clipboard.writeText(response);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  const s = sentiment ? sentimentConfig[sentiment] : null;

  return (
    <div style={{ fontFamily: "'Inter', sans-serif", background: "#f0e8d8", minHeight: "100vh" }}>
      {/* Header */}
      <div style={{ background: "#0a2a3d", padding: "18px 28px", display: "flex", alignItems: "center", gap: 12 }}>
        <span style={{ fontFamily: "Georgia, serif", color: "#fff", fontSize: 20, fontStyle: "italic" }}>
          Vela <span style={{ color: "#5ba8c4" }}>Mayorca</span>
        </span>
        <span style={{ marginLeft: "auto", fontSize: 11, color: "#7a8fa0", letterSpacing: "0.08em", textTransform: "uppercase" }}>
          Generador de reseñas
        </span>
      </div>

      {/* Wave */}
      <svg viewBox="0 0 1440 24" xmlns="http://www.w3.org/2000/svg" style={{ display: "block", lineHeight: 0 }} preserveAspectRatio="none" height={24}>
        <path d="M0,12 C360,24 1080,0 1440,12 L1440,0 L0,0 Z" fill="#0a2a3d"/>
      </svg>

      <div style={{ maxWidth: 720, margin: "0 auto", padding: "28px 18px 60px" }}>

        {/* Input card */}
        <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #d4e4ef", padding: 24, marginBottom: 18, boxShadow: "0 2px 12px rgba(10,42,61,0.06)" }}>
          <p style={{ fontFamily: "Georgia, serif", fontStyle: "italic", color: "#5ba8c4", fontSize: 13, letterSpacing: "0.06em", marginBottom: 8 }}>
            Nueva reseña recibida
          </p>
          <label style={{ display: "block", fontSize: 11, fontWeight: 600, color: "#7a8fa0", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 8 }}>
            Texto de la reseña
          </label>
          <textarea
            value={review}
            onChange={e => setReview(e.target.value)}
            placeholder="Pega aquí la reseña del cliente tal como aparece en Google..."
            style={{ width: "100%", border: "1px solid #d4e4ef", borderRadius: 8, padding: "12px 14px", fontFamily: "inherit", fontSize: 14, lineHeight: 1.65, color: "#2c3e50", resize: "vertical", minHeight: 120, background: "#fafcfe", outline: "none" }}
          />
          <div style={{ display: "flex", gap: 12, marginTop: 14, flexWrap: "wrap", alignItems: "center" }}>
            <select
              value={lang}
              onChange={e => setLang(e.target.value)}
              style={{ padding: "9px 14px", border: "1px solid #d4e4ef", borderRadius: 8, fontFamily: "inherit", fontSize: 13, color: "#2c3e50", background: "#fafcfe", cursor: "pointer" }}
            >
              {langOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <button
              onClick={generate}
              disabled={loading}
              style={{ background: loading ? "#7a8fa0" : "#0a2a3d", color: "#fff", border: "none", padding: "10px 22px", borderRadius: 8, fontFamily: "inherit", fontSize: 14, fontWeight: 600, cursor: loading ? "not-allowed" : "pointer", display: "flex", alignItems: "center", gap: 8, letterSpacing: "0.02em" }}
            >
              {loading ? (
                <>
                  <span style={{ display: "inline-block", width: 13, height: 13, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />
                  Generando...
                </>
              ) : "⛵ Generar respuesta"}
            </button>
          </div>
          {error && (
            <div style={{ background: "#fdecea", color: "#c0392b", borderRadius: 8, padding: "10px 14px", fontSize: 13, marginTop: 12 }}>
              {error}
            </div>
          )}
        </div>

        {/* Result card */}
        {response && (
          <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #d4e4ef", padding: 24, boxShadow: "0 2px 12px rgba(10,42,61,0.06)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <p style={{ fontFamily: "Georgia, serif", fontStyle: "italic", color: "#5ba8c4", fontSize: 13 }}>Respuesta generada</p>
              {s && (
                <span style={{ background: s.bg, color: s.color, fontSize: 12, fontWeight: 600, padding: "4px 12px", borderRadius: 20, letterSpacing: "0.04em" }}>
                  {s.label}
                </span>
              )}
            </div>
            <div style={{ fontSize: 14, lineHeight: 1.75, color: "#2c3e50", whiteSpace: "pre-wrap", background: "#f7fbff", border: "1px solid #d4e4ef", borderRadius: 8, padding: 16 }}>
              {response}
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 14, flexWrap: "wrap", alignItems: "center" }}>
              <button
                onClick={copy}
                style={{ background: "#5ba8c4", color: "#fff", border: "none", padding: "9px 20px", borderRadius: 8, fontFamily: "inherit", fontSize: 13, fontWeight: 600, cursor: "pointer" }}
              >
                {copied ? "✓ Copiado" : "Copiar respuesta"}
              </button>
              <button
                onClick={generate}
                style={{ background: "transparent", color: "#7a8fa0", border: "1px solid #d4e4ef", padding: "9px 20px", borderRadius: 8, fontFamily: "inherit", fontSize: 13, cursor: "pointer" }}
              >
                Regenerar
              </button>
            </div>
          </div>
        )}

        {/* Tip */}
        <div style={{ marginTop: 24, padding: "16px 18px", background: "rgba(91,168,196,0.1)", borderLeft: "3px solid #5ba8c4", borderRadius: "0 8px 8px 0", fontSize: 13, color: "#1a4a6e", lineHeight: 1.6 }}>
          <strong>💡 Consejo:</strong> Copia la respuesta y pégala en Google Business Profile → Reseñas → busca la reseña → "Responder". Google notificará al cliente automáticamente.
        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

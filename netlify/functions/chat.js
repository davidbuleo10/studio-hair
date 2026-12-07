exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return { statusCode: 405, body: JSON.stringify({ error: "Método no permitido" }) };
  const webhookUrl = process.env.MAKE_WEBHOOK_URL;
  if (!webhookUrl) return { statusCode: 500, body: JSON.stringify({ error: "Falta configurar MAKE_WEBHOOK_URL en Netlify" }) };
  try {
    const upstream = await fetch(webhookUrl, { method: "POST", headers: { "Content-Type": "application/json" }, body: event.body || "{}" });
    const text = await upstream.text();
    if (!upstream.ok) return { statusCode: upstream.status, body: JSON.stringify({ error: "El agente no pudo procesar la petición." }) };
    let reply = text;
    try { const data = JSON.parse(text); reply = typeof data === "string" ? data : (data.reply || data.respuesta || data.response || data.message || data.body || text); } catch {}
    return { statusCode: 200, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reply }) };
  } catch {
    return { statusCode: 500, body: JSON.stringify({ error: "Error al conectar con el asistente." }) };
  }
};

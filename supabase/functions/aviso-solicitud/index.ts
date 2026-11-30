// Trufing · Edge Function «aviso-solicitud»
// La llama el trigger solicitudes_aviso_email al insertar una solicitud y envía
// un email con todos los datos mediante Resend (https://resend.com).
//
// Secretos (Supabase → Edge Functions → Secrets):
//   RESEND_API_KEY   obligatorio
//   AVISO_DESTINO    opcional, por defecto lsd1091@gmail.com
//   AVISO_REMITENTE  opcional, por defecto "Trufing <onboarding@resend.dev>"
//                    (cambiarlo cuando el dominio propio esté verificado en Resend)
//
// No requiere JWT: solo recibe el id y, para evitar abusos, únicamente avisa
// una vez por solicitud y solo si se creó hace menos de 10 minutos.
import { createClient } from "npm:@supabase/supabase-js@2";

const TIPOS: Record<string, string> = {
  catalogo: "Modelo del catálogo",
  diseno_propio: "Diseño propio",
  idea_libre: "Idea libre",
};
const FORMAS: Record<string, string> = { rectangular: "Rectangular", redonda: "Redonda", irregular: "Forma libre" };

const esc = (v: unknown) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function fila(titulo: string, valor: unknown) {
  if (valor === null || valor === undefined || valor === "") return "";
  return `<tr><th align="left" style="padding:6px 12px 6px 0;color:#6b5e53;font-weight:600;vertical-align:top">${esc(titulo)}</th>` +
    `<td style="padding:6px 0;white-space:pre-wrap">${esc(valor)}</td></tr>`;
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Método no permitido", { status: 405 });

  let id = "";
  try { id = String((await req.json()).id ?? ""); } catch { /* cuerpo no válido */ }
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    return new Response("Id no válido", { status: 400 });
  }

  const apiKey = Deno.env.get("RESEND_API_KEY");
  if (!apiKey) return new Response("Falta RESEND_API_KEY", { status: 500 });

  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  // Reserva el aviso de forma atómica: una sola vez y solo para solicitudes recientes.
  const hace10min = new Date(Date.now() - 10 * 60 * 1000).toISOString();
  const { data: s, error } = await sb.from("solicitudes")
    .update({ aviso_enviado_at: new Date().toISOString() })
    .eq("id", id).is("aviso_enviado_at", null).gte("created_at", hace10min)
    .select().maybeSingle();
  if (error) return new Response("Error al leer la solicitud", { status: 500 });
  if (!s) return new Response("Nada que avisar", { status: 200 });

  let enlaceImagen = "";
  if (s.imagen_path) {
    const { data } = await sb.storage.from("imagenes-clientes").createSignedUrl(s.imagen_path, 60 * 60 * 24 * 7);
    enlaceImagen = data?.signedUrl ?? "";
  }

  const medida = s.forma === "redonda" ? `Ø ${s.ancho_cm} cm` : `${s.ancho_cm} × ${s.largo_cm} cm`;
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;color:#2b2420;max-width:620px">
<h2 style="font-family:Georgia,serif;font-weight:normal;margin:0 0 4px">Nueva solicitud de ${esc(s.nombre)}</h2>
<p style="margin:0 0 18px;color:#6b5e53">${esc(TIPOS[s.tipo] ?? s.tipo)} · ${esc(medida)} · recibida el ${esc(new Date(s.created_at).toLocaleString("es-ES", { timeZone: "Europe/Madrid" }))}</p>
<table style="border-collapse:collapse">
${fila("Nombre", s.nombre)}
${fila("Email", s.email)}
${fila("Teléfono", s.telefono)}
${fila("Tipo", TIPOS[s.tipo] ?? s.tipo)}
${fila("Modelo", s.modelo_ref)}
${fila("Medida", medida)}
${fila("Forma", FORMAS[s.forma] ?? s.forma)}
${fila("Colores", s.colores)}
${fila("Estancia", s.estancia)}
${fila("Descripción", s.descripcion)}
</table>
${enlaceImagen ? `<p style="margin:18px 0"><a href="${esc(enlaceImagen)}" style="color:#a44a28">Ver la imagen que ha enviado</a> (enlace válido 7 días)</p>` : ""}
<p style="margin:18px 0 0;color:#6b5e53;font-size:13px">Responde a este email para escribir directamente a ${esc(s.email)}. La solicitud está en Supabase → Table Editor → solicitudes (id ${esc(s.id)}).</p>
</div>`;

  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: Deno.env.get("AVISO_REMITENTE") ?? "Trufing <onboarding@resend.dev>",
      to: [Deno.env.get("AVISO_DESTINO") ?? "lsd1091@gmail.com"],
      reply_to: s.email,
      subject: `Nueva solicitud: ${s.nombre} · ${TIPOS[s.tipo] ?? s.tipo} · ${medida}`,
      html,
    }),
  });

  if (!r.ok) {
    // Libera la marca para poder reintentar el aviso
    await sb.from("solicitudes").update({ aviso_enviado_at: null }).eq("id", id);
    return new Response("Resend " + r.status + ": " + (await r.text()), { status: 502 });
  }
  return new Response("Aviso enviado", { status: 200 });
});

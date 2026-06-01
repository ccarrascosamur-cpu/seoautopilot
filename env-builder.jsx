"use client";
import React, { useState } from "react";

const EnvBuilder = () => {
  const [supabase, setSupabase] = useState({ url: "", key: "" });
  const [openai, setOpenai] = useState("");
  const [dataforseo, setDataforseo] = useState({ login: "", password: "" });
  const [security, setSecurity] = useState({ cronSecret: "", panelPassword: "" });
  const [stores, setStores] = useState([
    { id: "portalzen", name: "Portal Zen", domain: "portalzen.cl", token: "", blogId: "" },
    { id: "sagradamadre", name: "Sagrada Madre", domain: "sagradamadre.cl", token: "", blogId: "" },
    { id: "pzmayorista", name: "Portal Zen Mayorista", domain: "portalzenmayorista.cl", token: "", blogId: "" },
    { id: "smmayorista", name: "Sagrada Madre Mayorista", domain: "sagradamadremayorista.cl", token: "", blogId: "" },
  ]);
  const [show, setShow] = useState("form");

  const updateStore = (idx, field, val) => {
    const ns = [...stores];
    ns[idx][field] = val;
    setStores(ns);
  };

  const generate = () => {
    const storesJson = JSON.stringify(
      stores.map(s => ({
        id: s.id,
        name: s.name,
        domain: s.domain,
        token: s.token,
        blog_id: s.blogId,
      }))
    );

    const env = `SUPABASE_URL=${supabase.url}
SUPABASE_SERVICE_KEY=${supabase.key}
OPENAI_API_KEY=${openai}
OPENAI_MODEL=gpt-4o-mini
DATAFORSEO_LOGIN=${dataforseo.login}
DATAFORSEO_PASSWORD=${dataforseo.password}
DATAFORSEO_LOCATION_CODE=2152
DATAFORSEO_LANGUAGE_CODE=es
CRON_SECRET=${security.cronSecret}
PANEL_PASSWORD=${security.panelPassword}
SHOPIFY_STORES='${storesJson}'`;

    return env;
  };

  const env = generate();
  const complete = supabase.url && supabase.key && openai && dataforseo.login && dataforseo.password && security.cronSecret && security.panelPassword && stores.every(s => s.token && s.blogId);

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: "32px 24px", fontFamily: "system-ui, -apple-system, sans-serif", color: "#1a1a1a", backgroundColor: "#fafafa", minHeight: "100vh" }}>
      <h1 style={{ fontSize: 28, marginBottom: 6, fontWeight: 600 }}>Variables de Entorno</h1>
      <p style={{ color: "#666", marginBottom: 24, fontSize: 14 }}>Recopila tus credenciales y genera el .env para Vercel</p>

      {show === "form" ? (
        <>
          {/* Supabase */}
          <section style={{ marginBottom: 32, backgroundColor: "#fff", border: "1px solid #e0e0e0", borderRadius: 8, padding: 20 }}>
            <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16, color: "#222" }}>Supabase</h2>
            <div style={{ marginBottom: 12 }}>
              <label style={{ display: "block", fontSize: 12, fontWeight: 500, marginBottom: 4, color: "#666", textTransform: "uppercase" }}>Project URL</label>
              <input
                type="text"
                placeholder="https://xxxxx.supabase.co"
                value={supabase.url}
                onChange={e => setSupabase({ ...supabase, url: e.target.value })}
                style={{ width: "100%", padding: "10px 12px", border: "1px solid #ddd", borderRadius: 6, fontSize: 14, fontFamily: "monospace" }}
              />
            </div>
            <div>
              <label style={{ display: "block", fontSize: 12, fontWeight: 500, marginBottom: 4, color: "#666", textTransform: "uppercase" }}>Service Role Key</label>
              <input
                type="password"
                placeholder="eyJ..."
                value={supabase.key}
                onChange={e => setSupabase({ ...supabase, key: e.target.value })}
                style={{ width: "100%", padding: "10px 12px", border: "1px solid #ddd", borderRadius: 6, fontSize: 14, fontFamily: "monospace" }}
              />
            </div>
          </section>

          {/* OpenAI */}
          <section style={{ marginBottom: 32, backgroundColor: "#fff", border: "1px solid #e0e0e0", borderRadius: 8, padding: 20 }}>
            <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16, color: "#222" }}>OpenAI</h2>
            <div>
              <label style={{ display: "block", fontSize: 12, fontWeight: 500, marginBottom: 4, color: "#666", textTransform: "uppercase" }}>API Key</label>
              <input
                type="password"
                placeholder="sk-..."
                value={openai}
                onChange={e => setOpenai(e.target.value)}
                style={{ width: "100%", padding: "10px 12px", border: "1px solid #ddd", borderRadius: 6, fontSize: 14, fontFamily: "monospace" }}
              />
            </div>
          </section>

          {/* DataForSEO */}
          <section style={{ marginBottom: 32, backgroundColor: "#fff", border: "1px solid #e0e0e0", borderRadius: 8, padding: 20 }}>
            <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16, color: "#222" }}>DataForSEO</h2>
            <div style={{ marginBottom: 12 }}>
              <label style={{ display: "block", fontSize: 12, fontWeight: 500, marginBottom: 4, color: "#666", textTransform: "uppercase" }}>Login</label>
              <input
                type="text"
                value={dataforseo.login}
                onChange={e => setDataforseo({ ...dataforseo, login: e.target.value })}
                style={{ width: "100%", padding: "10px 12px", border: "1px solid #ddd", borderRadius: 6, fontSize: 14 }}
              />
            </div>
            <div>
              <label style={{ display: "block", fontSize: 12, fontWeight: 500, marginBottom: 4, color: "#666", textTransform: "uppercase" }}>Password</label>
              <input
                type="password"
                value={dataforseo.password}
                onChange={e => setDataforseo({ ...dataforseo, password: e.target.value })}
                style={{ width: "100%", padding: "10px 12px", border: "1px solid #ddd", borderRadius: 6, fontSize: 14 }}
              />
            </div>
          </section>

          {/* Tiendas Shopify */}
          <section style={{ marginBottom: 32 }}>
            <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16, color: "#222" }}>Tiendas Shopify</h2>
            {stores.map((s, idx) => (
              <div key={s.id} style={{ backgroundColor: "#fff", border: "1px solid #e0e0e0", borderRadius: 8, padding: 16, marginBottom: 12 }}>
                <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12, color: "#333" }}>{s.name}</h3>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div>
                    <label style={{ display: "block", fontSize: 12, fontWeight: 500, marginBottom: 4, color: "#666", textTransform: "uppercase" }}>Token (shpat_...)</label>
                    <input
                      type="password"
                      placeholder="shpat_"
                      value={s.token}
                      onChange={e => updateStore(idx, "token", e.target.value)}
                      style={{ width: "100%", padding: "10px 12px", border: "1px solid #ddd", borderRadius: 6, fontSize: 13, fontFamily: "monospace" }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: 12, fontWeight: 500, marginBottom: 4, color: "#666", textTransform: "uppercase" }}>Blog ID</label>
                    <input
                      type="text"
                      placeholder="00000000001"
                      value={s.blogId}
                      onChange={e => updateStore(idx, "blogId", e.target.value)}
                      style={{ width: "100%", padding: "10px 12px", border: "1px solid #ddd", borderRadius: 6, fontSize: 13 }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </section>

          {/* Seguridad */}
          <section style={{ marginBottom: 32, backgroundColor: "#fff", border: "1px solid #e0e0e0", borderRadius: 8, padding: 20 }}>
            <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16, color: "#222" }}>Seguridad</h2>
            <div style={{ marginBottom: 12 }}>
              <label style={{ display: "block", fontSize: 12, fontWeight: 500, marginBottom: 4, color: "#666", textTransform: "uppercase" }}>CRON_SECRET (string aleatorio)</label>
              <input
                type="text"
                placeholder="un_string_largo_aleatorio"
                value={security.cronSecret}
                onChange={e => setSecurity({ ...security, cronSecret: e.target.value })}
                style={{ width: "100%", padding: "10px 12px", border: "1px solid #ddd", borderRadius: 6, fontSize: 14, fontFamily: "monospace" }}
              />
              <small style={{ color: "#999", display: "block", marginTop: 4 }}>Usa algo como: {Math.random().toString(36).substring(2, 15)}</small>
            </div>
            <div>
              <label style={{ display: "block", fontSize: 12, fontWeight: 500, marginBottom: 4, color: "#666", textTransform: "uppercase" }}>PANEL_PASSWORD (tu clave del panel)</label>
              <input
                type="password"
                placeholder="tu_clave_segura"
                value={security.panelPassword}
                onChange={e => setSecurity({ ...security, panelPassword: e.target.value })}
                style={{ width: "100%", padding: "10px 12px", border: "1px solid #ddd", borderRadius: 6, fontSize: 14 }}
              />
            </div>
          </section>

          <button
            onClick={() => setShow("env")}
            disabled={!complete}
            style={{
              width: "100%",
              padding: "12px 16px",
              backgroundColor: complete ? "#2563eb" : "#ccc",
              color: "#fff",
              border: "none",
              borderRadius: 6,
              fontSize: 14,
              fontWeight: 600,
              cursor: complete ? "pointer" : "default",
              transition: "background .2s",
            }}
          >
            {complete ? "Generar .env" : "Completa todos los campos"}
          </button>
        </>
      ) : (
        <>
          <div style={{ backgroundColor: "#fff", border: "1px solid #e0e0e0", borderRadius: 8, padding: 20, marginBottom: 16 }}>
            <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12, color: "#222" }}>.env para Vercel</h2>
            <p style={{ fontSize: 12, color: "#666", marginBottom: 12 }}>Copia y pega en Vercel → Settings → Environment Variables</p>
            <textarea
              readOnly
              value={env}
              onClick={e => e.target.select()}
              style={{
                width: "100%",
                height: 400,
                padding: "12px",
                fontFamily: "monospace",
                fontSize: 12,
                border: "1px solid #ddd",
                borderRadius: 6,
                backgroundColor: "#f5f5f5",
                color: "#333",
                resize: "vertical",
                lineHeight: 1.6,
              }}
            />
            <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(env);
                  alert("Copiado al portapapeles ✓");
                }}
                style={{
                  flex: 1,
                  padding: "10px 16px",
                  backgroundColor: "#10b981",
                  color: "#fff",
                  border: "none",
                  borderRadius: 6,
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Copiar al portapapeles
              </button>
              <button
                onClick={() => setShow("form")}
                style={{
                  padding: "10px 16px",
                  backgroundColor: "#6b7280",
                  color: "#fff",
                  border: "none",
                  borderRadius: 6,
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Editar
              </button>
            </div>
          </div>

          <div style={{ backgroundColor: "#fef3c7", border: "1px solid #fcd34d", borderRadius: 8, padding: 16, fontSize: 13, color: "#92400e" }}>
            <strong>Próximo paso:</strong> Ve a tu proyecto en Vercel → Settings → Environment Variables → pega el contenido que copiaste. Luego redeploy.
          </div>
        </>
      )}
    </div>
  );
};

export default EnvBuilder;

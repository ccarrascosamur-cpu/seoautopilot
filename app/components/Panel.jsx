"use client";
import { useState, useEffect, useCallback } from "react";

export default function Panel({ stores }) {
  const [tab, setTab] = useState("draft");
  const [articles, setArticles] = useState([]);
  const [seeds, setSeeds] = useState([]);
  const [openId, setOpenId] = useState(null);
  const [edit, setEdit] = useState({});
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");

  const storeName = (id) => stores.find((s) => s.id === id)?.name || id;
  const flash = (m) => { setToast(m); setTimeout(() => setToast(""), 2600); };

  // Mostrar mensaje de conexión exitosa al regresar del OAuth
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const connected = params.get("connected");
    if (connected) {
      const name = stores.find((s) => s.id === connected)?.name || connected;
      flash(`Tienda "${name}" conectada exitosamente ✓`);
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, []);

  const load = useCallback(async () => {
    if (tab === "seeds") {
      const r = await fetch("/api/keywords");
      setSeeds((await r.json()).seeds || []);
    } else if (tab !== "stores") {
      const r = await fetch(`/api/articles?status=${tab}`);
      setArticles((await r.json()).articles || []);
    }
  }, [tab]);

  useEffect(() => { load(); }, [load]);

  function openEditor(a) {
    setOpenId(openId === a.id ? null : a.id);
    setEdit({
      title: a.title,
      meta_description: a.meta_description || "",
      tags: a.tags || "",
      body_html: a.body_html,
    });
  }

  async function save(id) {
    setBusy(true);
    await fetch(`/api/articles/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(edit),
    });
    setBusy(false);
    flash("Cambios guardados");
    load();
  }

  async function setStatus(id, status) {
    await fetch(`/api/articles/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    flash(status === "rejected" ? "Descartado" : "Actualizado");
    setOpenId(null);
    load();
  }

  async function publish(id) {
    setBusy(true);
    const r = await fetch(`/api/articles/${id}/publish`, { method: "POST" });
    const d = await r.json();
    setBusy(false);
    if (r.ok) { flash("Publicado en Shopify ✓"); setOpenId(null); load(); }
    else flash("Error: " + d.error);
  }

  async function runNow() {
    setBusy(true);
    flash("Ejecutando investigación… puede tardar 1-3 min");
    await fetch("/api/cron/research").catch(() => {});
    setBusy(false);
    flash("Listo. Refrescando borradores…");
    setTimeout(load, 500);
  }

  // Semillas
  const [newStore, setNewStore] = useState(stores[0]?.id || "");
  const [newTerm, setNewTerm] = useState("");
  async function addSeed() {
    if (!newTerm.trim()) return;
    await fetch("/api/keywords", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ store_id: newStore, term: newTerm.trim() }),
    });
    setNewTerm("");
    load();
  }
  async function delSeed(id) {
    await fetch(`/api/keywords?id=${id}`, { method: "DELETE" });
    load();
  }

  const tabs = [
    ["draft", "Borradores"],
    ["published", "Publicados"],
    ["rejected", "Descartados"],
    ["seeds", "Keywords semilla"],
    ["stores", "Conectar tiendas"],
  ];

  return (
    <div className="wrap">
      <header className="top">
        <div>
          <h1>SEO <em>Autopilot</em></h1>
          <div className="sub">Investiga · redacta · optimiza (Google + ChatGPT) · publica con tu aprobación</div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button className="btn primary" disabled={busy} onClick={runNow}>Ejecutar ahora</button>
          <button className="btn" onClick={() => { document.cookie = "auth=; Max-Age=0; path=/"; location.reload(); }}>
            Salir
          </button>
        </div>
      </header>

      <div className="tabs">
        {tabs.map(([k, label]) => (
          <button key={k} className={"tab" + (tab === k ? " active" : "")} onClick={() => { setTab(k); setOpenId(null); }}>
            {label}
            {k === "stores" && stores.some((s) => !s.connected) && (
              <span style={{ marginLeft: 6, background: "var(--amber)", color: "#000", borderRadius: 99, fontSize: 10, padding: "1px 6px" }}>
                {stores.filter((s) => !s.connected).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {tab === "stores" ? (
        <div>
          <div className="empty" style={{ marginBottom: 0 }}>
            Autoriza cada tienda para que SEO Autopilot pueda publicar artículos en Shopify.
          </div>
          {stores.map((s) => (
            <div className="card" key={s.id} style={{ padding: "14px 22px" }}>
              <div className="row" style={{ alignItems: "center" }}>
                <div style={{ flex: 1 }}>
                  <h3 style={{ margin: 0 }}>{s.name}</h3>
                  <div className="meta" style={{ marginTop: 4 }}>
                    <span style={{ fontSize: 12, opacity: 0.6 }}>{s.domain}</span>
                    {s.connected
                      ? <span className="pill" style={{ marginLeft: 10, background: "#22c55e22", color: "#22c55e" }}>Conectada ✓</span>
                      : <span className="pill" style={{ marginLeft: 10, background: "#f9731622", color: "#f97316" }}>Sin conectar</span>
                    }
                  </div>
                </div>
                <div>
                  <a
                    href={`/api/shopify/install?store_id=${s.id}`}
                    className={"btn" + (s.connected ? "" : " primary")}
                    style={{ textDecoration: "none", display: "inline-block" }}
                  >
                    {s.connected ? "Reconectar" : "Conectar"}
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : tab === "seeds" ? (
        <>
          <div className="seedform">
            <select value={newStore} onChange={(e) => setNewStore(e.target.value)}>
              {stores.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <input placeholder="ej: sahumerios para limpiar energía" value={newTerm}
              onChange={(e) => setNewTerm(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addSeed()} />
            <button className="btn primary" onClick={addSeed}>Agregar semilla</button>
          </div>
          {seeds.length === 0 && <div className="empty">Sin semillas aún. Agrega términos base por tienda.</div>}
          {seeds.map((s) => (
            <div className="card" key={s.id} style={{ padding: "0 22px" }}>
              <div className="seedrow">
                <div><span className="pill store">{storeName(s.store_id)}</span> &nbsp; {s.term}</div>
                <button className="btn ghost-red" onClick={() => delSeed(s.id)}>Eliminar</button>
              </div>
            </div>
          ))}
        </>
      ) : (
        <>
          {articles.length === 0 && <div className="empty">Nada por aquí todavía.</div>}
          {articles.map((a) => (
            <div className="card" key={a.id}>
              <div className="row">
                <div style={{ flex: 1 }}>
                  <h3>{a.title}</h3>
                  <div className="meta">
                    <span className="pill store">{storeName(a.store_id)}</span> &nbsp;
                    <span className="pill">kw: {a.keyword}</span>
                    {a.published_url && <> &nbsp; <a href={a.published_url} target="_blank" style={{ color: "var(--amber)" }}>ver artículo ↗</a></>}
                  </div>
                </div>
                <div className="actions">
                  {tab === "draft" && (
                    <>
                      <button className="btn" onClick={() => openEditor(a)}>{openId === a.id ? "Cerrar" : "Revisar"}</button>
                      <button className="btn primary" disabled={busy} onClick={() => publish(a.id)}>Aprobar y publicar</button>
                      <button className="btn ghost-red" onClick={() => setStatus(a.id, "rejected")}>Descartar</button>
                    </>
                  )}
                  {tab === "rejected" && <button className="btn" onClick={() => setStatus(a.id, "draft")}>Restaurar</button>}
                </div>
              </div>

              {openId === a.id && (
                <div className="editor">
                  <label>Título (SEO)</label>
                  <input value={edit.title} onChange={(e) => setEdit({ ...edit, title: e.target.value })} />
                  <label>Meta descripción</label>
                  <input value={edit.meta_description} onChange={(e) => setEdit({ ...edit, meta_description: e.target.value })} />
                  <label>Tags</label>
                  <input value={edit.tags} onChange={(e) => setEdit({ ...edit, tags: e.target.value })} />
                  <label>Cuerpo (HTML)</label>
                  <textarea value={edit.body_html} onChange={(e) => setEdit({ ...edit, body_html: e.target.value })} />
                  <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
                    <button className="btn" disabled={busy} onClick={() => save(a.id)}>Guardar cambios</button>
                    <button className="btn primary" disabled={busy} onClick={() => publish(a.id)}>Aprobar y publicar</button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </>
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

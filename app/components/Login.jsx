"use client";
import { useState } from "react";

export default function Login() {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");

  async function submit() {
    setErr("");
    const res = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: pw }),
    });
    if (res.ok) location.reload();
    else setErr("Clave incorrecta");
  }

  return (
    <div className="wrap">
      <div className="login">
        <h1>
          SEO <em>Autopilot</em>
        </h1>
        <p>Cola de revisión · 4 tiendas</p>
        <input
          type="password"
          placeholder="Clave de acceso"
          value={pw}
          onChange={(e) => setPw(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
        />
        <button className="btn primary" style={{ width: "100%" }} onClick={submit}>
          Entrar
        </button>
        <div className="err">{err}</div>
      </div>
    </div>
  );
}

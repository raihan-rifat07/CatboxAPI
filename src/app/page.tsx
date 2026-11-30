"use client";

import { Link2, Package, ShieldCheck } from "lucide-react";
import { SiteShell } from "@/src/components/site-shell";
import { UploadPanel } from "@/src/components/upload-panel";

export default function Home() {
  return <SiteShell>
    <section className="hero">
      <div className="container hero-grid">
        <div>
          <div className="eyebrow">// catbox.moe — guest uploader</div>
          <h1>Drop a file.<br/>Get a <em>direct link.</em></h1>
          <p className="hero-copy">Catbox, minus the clutter. Upload up to 200 MB with no account and no key, and walk away with a link you can hotlink anywhere.</p>
          <div className="hero-badges">
            <span className="mini-badge"><span className="mini-dot"/> no account</span>
            <span className="mini-badge">no api key</span>
            <span className="mini-badge">200 MB max</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-row"><span>guest cap</span><b className="orange">200 MB</b></div>
          <div className="stat-row"><span>link type</span><b>direct file</b></div>
          <div className="stat-row"><span>account</span><b>not needed</b></div>
          <div className="stat-row"><span>api key</span><b>not needed</b></div>
        </div>
      </div>
    </section>

    <section className="section">
      <div className="container"><UploadPanel/></div>
    </section>

    <section className="section">
      <div className="container">
        <div className="section-head">
          <div className="eyebrow">// why catbox</div>
          <h2>Small surface. Serious functionality.</h2>
          <p>Each upload goes straight to the provider — no storage on this server.</p>
        </div>
        <div className="feature-grid">
          <article className="feature-card"><span className="feature-num">01</span><div className="feature-icon"><ShieldCheck size={18}/></div><h3>Guest upload, no key</h3><p>Catbox needs no account and no API key — the documented user API, proxied through /api/upload.</p></article>
          <article className="feature-card"><span className="feature-num">02</span><div className="feature-icon"><Link2 size={18}/></div><h3>Direct links</h3><p>Every upload returns a direct files.catbox.moe link you can hotlink, embed or download as bytes.</p></article>
          <article className="feature-card"><span className="feature-num">03</span><div className="feature-icon"><Package size={18}/></div><h3>200 MB files</h3><p>The biggest guest cap of the three mirrors — any file type, up to 200 MB.</p></article>
        </div>
      </div>
    </section>

    <section className="section">
      <div className="container">
        <div className="section-head">
          <div className="eyebrow">// api</div>
          <h2>One POST. No auth.</h2>
          <p>Use it from your own apps.</p>
        </div>
        <pre className="code">{`const form = new FormData();
form.set("file", file, file.name);
const res = await fetch("/api/upload", { method: "POST", body: form });
const data = await res.json(); // { ok, shareUrl, directUrl, note }`}</pre>
      </div>
    </section>
  </SiteShell>;
}

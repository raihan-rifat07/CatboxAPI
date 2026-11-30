"use client";

import Link from "next/link";
import { ArrowRight, Link2, Package, ShieldCheck } from "lucide-react";
import { SiteShell } from "@/src/components/site-shell";
import { UploadPanel } from "@/src/components/upload-panel";

export default function Home() {
  return <SiteShell>
    <section className="hero">
      <div className="container hero-grid">
        <div>
          <div className="eyebrow">Catbox / Guest uploader</div>
          <h1>Share files with a <em>direct</em> interface.</h1>
          <p className="hero-copy">A clean guest uploader for catbox.moe. No account, no key: pick a file, get a direct files.catbox.moe link.</p>
          <div className="hero-badges"><span className="mini-badge"><span className="mini-dot"/> Guest upload — no key</span><span className="mini-badge">Up to 200 MB</span><span className="mini-badge">Files stay unless inactive / abuse-reported</span></div>
        </div>
        <div className="hero-orbit" aria-hidden="true">
          <div className="glow" />
          <div className="device">
            <div className="device-screen">
              <div className="device-bar"><div className="device-dots"><span/><span/><span/></div><span>Catbox / upload</span><span>•••</span></div>
              <div className="device-search">Drop a file, get a share link…</div>
              <div className="device-card"><strong>Permanent-ish file host — catbox.moe</strong><small>Guest cap 200 MB · Files stay unless inactive / abuse-reported</small>
                <div className="device-row"><div className="device-file"><i>FX</i><div><b>your-file.zip</b><span>200 MB max</span></div></div><span className="device-pill">share link</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section className="section" id="upload">
      <div className="container"><div className="section-head"><div><div className="eyebrow">Start here</div><h2>Upload once. Share everywhere.</h2><p>One file, one POST, one share link — the provider's own guest flow behind a clean interface.</p></div></div><UploadPanel/></div>
    </section>

    <section className="section alt">
      <div className="container"><div className="section-head center"><div className="eyebrow">Built for shipping</div><h2>Small surface. Serious functionality.</h2><p>Each upload goes straight to the provider — no account, no key, no storage on this server.</p></div>
        <div className="feature-grid">        <article className="feature-card"><div className="feature-icon"><ShieldCheck size={18}/></div><h3>Guest upload, no key</h3><p>Catbox needs no account and no API key — the documented user API, proxied through /api/upload.</p></article>
        <article className="feature-card"><div className="feature-icon"><Link2 size={18}/></div><h3>Direct links</h3><p>Every upload returns a direct files.catbox.moe link you can hotlink, embed or download as bytes.</p></article>
        <article className="feature-card"><div className="feature-icon"><Package size={18}/></div><h3>200 MB files</h3><p>The biggest guest cap of the three mirrors — any file type, up to 200 MB.</p></article></div>
      </div>
    </section>

    <section className="section">
      <div className="container">
        <div className="section-head split"><div><div className="eyebrow">API</div><h2>Use it from your own apps.</h2><p>One multipart POST. No auth.</p></div></div>
        <pre className="code">{`const form = new FormData();
form.set("file", file, file.name);
const res = await fetch("/api/upload", { method: "POST", body: form });
const data = await res.json(); // { ok, shareUrl, directUrl?, deleteUrl?, note? }`}</pre>
      </div>
    </section>
  </SiteShell>;
}

"use client";

import { Link2, Package, ShieldCheck } from "lucide-react";
import { SiteShell } from "@/src/components/site-shell";
import { UploadPanel } from "@/src/components/upload-panel";

export default function Home() {
  return <SiteShell>
    <section className="hero">
      <div className="container hero-grid">
        <div>
          <p className="eyebrow">catbox.moe guest uploader</p>
          <h1>Drop a file, get a direct link</h1>
          <p className="hero-copy">Files go straight to Catbox and stay there. No account where Catbox accepts guest uploads; on datacenter hosts the server uses a CATBOX_USERHASH instead.</p>
        </div>
        <dl className="fact-list">
          <div className="fact-row"><dt>Provider</dt><dd>catbox.moe</dd></div>
          <div className="fact-row"><dt>File limit</dt><dd>200 MB</dd></div>
          <div className="fact-row"><dt>Link type</dt><dd>Direct file</dd></div>
          <div className="fact-row"><dt>Short link</dt><dd>Included with every upload</dd></div>
        </dl>
      </div>
    </section>

    <section className="section upload-section">
      <div className="container"><UploadPanel/></div>
    </section>

    <section className="section">
      <div className="container">
        <div className="section-head">
          <h2>How an upload is stored</h2>
          <p>One provider, no copies on this server. If Catbox refuses an upload, the error says exactly why.</p>
        </div>
        <div className="feature-grid">
          <article className="feature"><ShieldCheck size={18} strokeWidth={1.5}/><h3>Straight to Catbox</h3><p>The file is proxied to the documented Catbox user API and stored on files.catbox.moe, where it stays unless inactive or abuse-reported.</p></article>
          <article className="feature"><Package size={18} strokeWidth={1.5}/><h3>200 MB, any type</h3><p>Images, video, audio, documents, archives. The only check up front is the 200 MB Catbox guest cap.</p></article>
          <article className="feature"><Link2 size={18} strokeWidth={1.5}/><h3>Short link included</h3><p>Every upload also returns a short /s/ link on this domain that redirects to the file, with click stats.</p></article>
        </div>
      </div>
    </section>

    <section className="section">
      <div className="container">
        <div className="section-head">
          <h2>API</h2>
          <p>One POST, no auth. On datacenter hosts, set CATBOX_USERHASH on the server or Catbox returns HTTP 412.</p>
        </div>
        <pre className="code">{`const form = new FormData();
form.set("file", file, file.name);
const res = await fetch("/api/upload", { method: "POST", body: form });
const data = await res.json();
// { ok, shareUrl, directUrl, shortUrl, note }`}</pre>
      </div>
    </section>
  </SiteShell>;
}

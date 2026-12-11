"use client";

import { ChevronRight, Link2, Package, ShieldCheck } from "lucide-react";
import { SiteShell } from "@/src/components/site-shell";
import { UploadPanel } from "@/src/components/upload-panel";

const FACTS: Array<[string, string]> = [
  ["Provider", "catbox.moe"],
  ["File limit", "200 MB"],
  ["Link type", "Direct file"],
  ["Short link", "Included"],
];

const FEATURES = [
  {
    icon: ShieldCheck,
    title: "Straight to Catbox",
    body: "The file is proxied to the documented Catbox user API and stored on files.catbox.moe, where it stays unless inactive or abuse-reported.",
  },
  {
    icon: Package,
    title: "200 MB, any type",
    body: "Images, video, audio, documents, archives. The only check up front is the 200 MB Catbox guest cap.",
  },
  {
    icon: Link2,
    title: "Short link included",
    body: "Every upload also returns a short /s/ link on this domain that redirects to the file, with click stats.",
  },
];

export default function Home() {
  return <SiteShell>
    <section className="hero">
      <div className="container">
        <p className="eyebrow">catbox.moe guest uploader</p>
        <h1>Drop a file, get a direct link</h1>
        <p className="hero-copy">Files go straight to Catbox and stay there. No account where Catbox accepts guest uploads; on datacenter hosts the server uses a CATBOX_USERHASH instead.</p>
      </div>
    </section>

    <section className="section upload-section" id="upload">
      <div className="container">
        <h2 className="section-label">Upload</h2>
        <UploadPanel/>
        <p className="section-footnote">Guest uploads work where Catbox accepts them. On datacenter hosts the server needs a CATBOX_USERHASH, and the error will say so if it is missing.</p>
      </div>
    </section>

    <section className="section" id="details">
      <div className="container">
        <h2 className="section-label">Details</h2>
        <dl className="group" style={{ margin: 0 }}>
          {FACTS.map(([label, value]) => (
            <div className="row" key={label}>
              <dt className="row-label">{label}</dt>
              <dd className="row-value" style={{ margin: "0 0 0 auto" }}>{value}</dd>
            </div>
          ))}
          <a className="row" href="https://catbox.moe" target="_blank" rel="noreferrer">
            <span className="row-label">About Catbox</span>
            <span className="row-value">catbox.moe</span>
            <ChevronRight size={18} strokeWidth={2} className="row-chevron"/>
          </a>
        </dl>
      </div>
    </section>

    <section className="section" id="storage">
      <div className="container">
        <h2 className="section-label">How an upload is stored</h2>
        <div className="group">
          {FEATURES.map(({ icon: Icon, title, body }) => (
            <article className="row feature-row" key={title}>
              <span className="icon-tile"><Icon size={17} strokeWidth={1.8}/></span>
              <div className="feature-text">
                <h3>{title}</h3>
                <p>{body}</p>
              </div>
            </article>
          ))}
        </div>
        <p className="section-footnote">One provider, no copies on this server. If Catbox refuses an upload, the error says exactly why.</p>
      </div>
    </section>

    <section className="section" id="api">
      <div className="container">
        <h2 className="section-label">API</h2>
        <pre className="code">{`const form = new FormData();
form.set("file", file, file.name);
const res = await fetch("/api/upload", {
  method: "POST",
  body: form,
});
const data = await res.json();
// { ok, shareUrl, directUrl,
//   shortUrl, note }`}</pre>
        <p className="section-footnote">One POST, no auth. On datacenter hosts, set CATBOX_USERHASH on the server or Catbox returns HTTP 412.</p>
      </div>
    </section>
  </SiteShell>;
}

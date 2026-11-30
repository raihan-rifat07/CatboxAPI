"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, UploadCloud } from "lucide-react";
import { useState } from "react";

export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <div className="app-shell">
      <header className="nav-wrap">
        <div className="nav-glass">
          <Link href="/" className="brand" aria-label="Catbox home" onClick={() => setOpen(false)}>
            <span className="brand-mark">CB</span>
            <span>Cat<span className="brand-accent">box</span></span>
          </Link>
          <nav className="nav-links" aria-label="Primary navigation">
            <Link href="/#upload" className={pathname === "/" ? "nav-link active" : "nav-link"}>Upload</Link>
            <a href="https://catbox.moe" target="_blank" rel="noreferrer" className="nav-link">catbox.moe ↗</a>
          </nav>
          <div className="nav-actions">
            <Link className="upload-nav" href="/#upload"><UploadCloud size={15}/> UPLOAD</Link>
            <button className="mobile-toggle" onClick={() => setOpen((v) => !v)} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open}>{open ? <X size={19}/> : <Menu size={19}/>}</button>
          </div>
        </div>
        {open && (
          <div className={`mobile-menu${open ? " open" : ""}`}>
            <Link href="/#upload" onClick={() => setOpen(false)}><UploadCloud size={15}/> Start an upload</Link>
            <a href="https://catbox.moe" target="_blank" rel="noreferrer">catbox.moe ↗</a>
          </div>
        )}
      </header>
      <main>{children}</main>
      <footer className="footer container">
        <div className="footer-brand"><span className="brand-mark">CB</span><span>Catbox</span></div>
        <div className="footer-copy">Independent TypeScript client · guest upload · direct links</div>
        <div className="footer-links"><a href="https://catbox.moe" target="_blank" rel="noreferrer">catbox.moe</a></div>
      </footer>
    </div>
  );
}

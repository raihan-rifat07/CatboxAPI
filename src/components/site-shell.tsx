"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Upload, X } from "lucide-react";
import { useState } from "react";

export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <div className="app-shell">
      <header className="nav-wrap">
        <div className="nav-bar">
          <Link href="/" className="brand" aria-label="Catbox home" onClick={() => setOpen(false)}>
            <span className="brand-mark" aria-hidden="true">CB</span>
            <span>Catbox</span>
          </Link>
          <nav className="nav-links" aria-label="Primary navigation">
            <Link href="/#upload" className={pathname === "/" ? "nav-link active" : "nav-link"}>Upload</Link>
            <a href="https://catbox.moe" target="_blank" rel="noreferrer" className="nav-link">catbox.moe</a>
          </nav>
          <div className="nav-actions">
            <Link className="upload-nav" href="/#upload"><Upload size={16} strokeWidth={1.5}/> Upload</Link>
            <button className="mobile-toggle" onClick={() => setOpen((v) => !v)} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open}>{open ? <X size={18} strokeWidth={1.5}/> : <Menu size={18} strokeWidth={1.5}/>}</button>
          </div>
        </div>
        {open && (
          <div className="mobile-menu">
            <Link href="/#upload" onClick={() => setOpen(false)}>Upload a file</Link>
            <a href="https://catbox.moe" target="_blank" rel="noreferrer">catbox.moe</a>
          </div>
        )}
      </header>
      <main>{children}</main>
      <footer className="footer container">
        <div className="footer-brand"><span className="brand-mark" aria-hidden="true">CB</span><span>Catbox</span></div>
        <p className="footer-copy">Catbox upload · direct link · short link included</p>
        <div className="footer-links">
          <a href="https://catbox.moe" target="_blank" rel="noreferrer">catbox.moe</a>
        </div>
      </footer>
    </div>
  );
}

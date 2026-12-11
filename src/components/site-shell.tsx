"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Code, Globe, Info, Upload } from "lucide-react";

const TABS = [
  { id: "upload", label: "Upload", icon: Upload },
  { id: "details", label: "Details", icon: Info },
  { id: "api", label: "API", icon: Code },
] as const;

type TabId = (typeof TABS)[number]["id"];

function scrollToSection(id: TabId) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  window.history.replaceState(null, "", `#${id}`);
}

export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [active, setActive] = useState<TabId>("upload");

  useEffect(() => {
    if (pathname !== "/") return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom) {
        setActive(TABS[TABS.length - 1].id);
        return;
      }
      let current: TabId = TABS[0].id;
      for (const tab of TABS) {
        const el = document.getElementById(tab.id);
        if (el && el.getBoundingClientRect().top <= 140) current = tab.id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [pathname]);

  const onTabClick = (event: React.MouseEvent, id: TabId) => {
    if (pathname !== "/") return; // let the link navigate home first
    event.preventDefault();
    setActive(id);
    scrollToSection(id);
  };

  return (
    <div className="app-shell">
      <header className="float-header">
        <Link href="/" className="brand" aria-label="Catbox home">
          <span className="brand-mark" aria-hidden="true">CB</span>
          <span>Catbox</span>
        </Link>
      </header>
      <main>{children}</main>
      <footer className="footer">
        <div className="footer-brand"><span className="brand-mark" aria-hidden="true">CB</span><span>Catbox</span></div>
        <p className="footer-copy">Catbox upload · direct link · short link included</p>
        <div className="footer-links">
          <a href="https://catbox.moe" target="_blank" rel="noreferrer">catbox.moe</a>
        </div>
      </footer>
      <nav className="float-tabbar" aria-label="Sections">
        {TABS.map(({ id, label, icon: Icon }) => (
          <a
            key={id}
            href={`/#${id}`}
            onClick={(event) => onTabClick(event, id)}
            className={active === id && pathname === "/" ? "tab active" : "tab"}
            aria-current={active === id && pathname === "/" ? "true" : undefined}
          >
            <Icon size={21} strokeWidth={1.9} aria-hidden="true" />
            <span>{label}</span>
          </a>
        ))}
        <a
          className="tab"
          href="https://catbox.moe"
          target="_blank"
          rel="noreferrer"
          aria-label="About Catbox (opens catbox.moe)"
        >
          <Globe size={21} strokeWidth={1.9} aria-hidden="true" />
          <span>About</span>
        </a>
      </nav>
    </div>
  );
}

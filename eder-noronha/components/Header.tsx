"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { contact, nav } from "@/lib/content";
import Signature from "./Signature";

type Theme = "dark" | "light";

export default function Header() {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<Theme>("dark");
  const [compact, setCompact] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  // Contraste: lê o data-theme da seção que está sob o cabeçalho.
  useEffect(() => {
    let raf = 0;
    const probe = () => {
      raf = 0;
      const y = 40;
      const sections = document.querySelectorAll<HTMLElement>("[data-theme]");
      let next: Theme = "dark";
      sections.forEach((s) => {
        const r = s.getBoundingClientRect();
        if (r.top <= y && r.bottom > y) next = (s.dataset.theme as Theme) || "dark";
      });
      setTheme(next);
      setCompact(window.scrollY > 24);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(probe);
    };
    probe();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Timeline do menu escalonado (referência: React Bits — Staggered Menu).
  useEffect(() => {
    const root = menuRef.current;
    if (!root) return;
    const ctx = gsap.context(() => {
      gsap.set(".smenu__layer, .smenu__panel", { xPercent: 101 });
      tlRef.current = gsap
        .timeline({ paused: true, defaults: { ease: "power4.out" } })
        .set(root, { visibility: "visible" })
        .to(".smenu__layer", { xPercent: 0, duration: 0.5, stagger: 0.07 }, 0)
        .to(".smenu__panel", { xPercent: 0, duration: 0.6 }, 0.12)
        .fromTo(
          ".smenu__item-label",
          { yPercent: 120, rotate: 5 },
          { yPercent: 0, rotate: 0, duration: 0.8, stagger: 0.06 },
          0.28,
        )
        .fromTo(".smenu__foot", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5 }, 0.45);
    }, root);
    return () => ctx.revert();
  }, []);

  const outside = () => [document.getElementById("conteudo"), document.querySelector("footer")];

  const close = useCallback((returnFocus = true) => {
    setOpen(false);
    if (returnFocus) toggleRef.current?.focus();
  }, []);

  useEffect(() => {
    const tl = tlRef.current;
    const root = menuRef.current;
    if (!tl || !root) return;
    const reduce = prefersReducedMotion();
    if (open) {
      outside().forEach((n) => n?.setAttribute("inert", ""));
      document.documentElement.classList.add("menu-open");
      if (reduce) tl.progress(1).pause();
      else tl.timeScale(1).play();
      const first = root.querySelector<HTMLAnchorElement>(".smenu__link");
      requestAnimationFrame(() => first?.focus());
    } else {
      outside().forEach((n) => n?.removeAttribute("inert"));
      document.documentElement.classList.remove("menu-open");
      if (reduce || tl.progress() === 0) tl.progress(0).pause();
      else tl.timeScale(2).reverse();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== "Tab") return;
      const panel = menuRef.current;
      const toggle = toggleRef.current;
      if (!panel || !toggle) return;
      const items = [toggle, ...Array.from(panel.querySelectorAll<HTMLElement>("a[href]"))];
      const i = items.indexOf(document.activeElement as HTMLElement);
      e.preventDefault();
      const next = e.shiftKey ? (i <= 0 ? items.length - 1 : i - 1) : i === items.length - 1 ? 0 : i + 1;
      items[next].focus();
    };
    const onResize = () => {
      if (window.innerWidth >= 900) close(false);
    };
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open, close]);

  return (
    <>
      <header className={`site-header is-${open ? "light" : theme}${compact ? " is-compact" : ""}`}>
        <div className="site-header__bar">
          <a className="site-header__brand" href="#inicio" aria-label="Eder Noronha — início">
            <Signature />
          </a>
          <nav className="site-header__nav" aria-label="Principal">
            <ul>
              {nav.map((item) => (
                <li key={item.href}>
                  <a className={item.href === "#contrate" ? "site-header__cta" : undefined} href={item.href}>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <button
            ref={toggleRef}
            className="site-header__toggle"
            type="button"
            aria-expanded={open}
            aria-controls="menu-movel"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="site-header__toggle-text">{open ? "Fechar" : "Menu"}</span>
            <span className={`burger${open ? " is-open" : ""}`} aria-hidden="true">
              <span />
              <span />
            </span>
          </button>
        </div>
      </header>

      <div className="smenu" ref={menuRef} aria-hidden={!open}>
        <span className="smenu__layer smenu__layer--sky" />
        <span className="smenu__layer smenu__layer--ocean" />
        <div className="smenu__panel" id="menu-movel" role="dialog" aria-modal="true" aria-label="Menu">
          <ul className="smenu__list">
            {nav.map((item) => (
              <li key={item.href} className="smenu__item">
                <a className="smenu__link" href={item.href} tabIndex={open ? 0 : -1} onClick={() => close(false)}>
                  <span className="smenu__item-label">{item.label}</span>
                </a>
              </li>
            ))}
          </ul>
          <div className="smenu__foot">
            <a href={contact.whatsappHref} target="_blank" rel="noopener noreferrer" tabIndex={open ? 0 : -1}>
              WhatsApp {contact.whatsappLabel}
            </a>
            <a href={contact.emailHref} tabIndex={open ? 0 : -1}>
              {contact.email}
            </a>
            <a href={contact.instagramHref} target="_blank" rel="noopener noreferrer" tabIndex={open ? 0 : -1}>
              Instagram {contact.instagramHandle}
            </a>
          </div>
        </div>
      </div>
    </>
  );
}

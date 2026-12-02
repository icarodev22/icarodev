"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { media, type MediaKey } from "@/lib/media";

type Item = { key: MediaKey; ar: number; focus: string; alt: string };

// Sequência pensada para alternar escala e ritmo; cada registro aparece uma única vez.
const items: Item[] = [
  {
    key: "expDeckCrowd",
    ar: 5 / 4,
    focus: "50% 62%",
    alt: "Eder Noronha nos controles, braços erguidos, cercado pelo público vestido de branco sob a cobertura da embarcação.",
  },
  {
    key: "expBoatDecks",
    ar: 4 / 5,
    focus: "50% 50%",
    alt: "Eder Noronha de boné azul e fones, concentrado nos equipamentos de DJ em uma lancha, com outra embarcação ao fundo.",
  },
  {
    key: "expDance",
    ar: 3 / 4,
    focus: "60% 50%",
    alt: "Eder Noronha dança em primeiro plano enquanto o público celebra de braços para cima no deck ensolarado.",
  },
  {
    key: "heroBoat",
    ar: 4 / 5,
    focus: "50% 50%",
    alt: "Vista aberta da lancha em movimento: o rastro branco no mar, os equipamentos de DJ no deck, um saxofonista e outras embarcações ao fundo.",
  },
  {
    key: "expBooth",
    ar: 1,
    focus: "50% 55%",
    alt: "Eder Noronha sorri com uma mão no mixer e a outra erguida, entre convidados que dançam ao redor.",
  },
];

export default function Experiences() {
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const drag = useRef({ active: false, moved: false, x: 0, left: 0, id: 0 });

  const update = useCallback(() => {
    const t = track.current;
    if (!t) return;
    const max = t.scrollWidth - t.clientWidth;
    const p = max > 0 ? t.scrollLeft / max : 1;
    if (bar.current) bar.current.style.transform = `scaleX(${0.12 + p * 0.88})`;
    setAtStart(t.scrollLeft <= 4);
    setAtEnd(t.scrollLeft >= max - 4);
  }, []);

  useEffect(() => {
    const t = track.current;
    if (!t) return;
    update();
    t.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      t.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [update]);

  const go = (dir: 1 | -1) => {
    const t = track.current;
    if (!t) return;
    const pad = parseFloat(getComputedStyle(t).scrollPaddingLeft) || 0;
    const starts = Array.from(t.querySelectorAll<HTMLElement>(".exp__item")).map((li) => li.offsetLeft - pad);
    const cur = t.scrollLeft;
    const target =
      dir === 1 ? starts.find((s) => s > cur + 8) ?? t.scrollWidth : [...starts].reverse().find((s) => s < cur - 8) ?? 0;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    t.scrollTo({ left: target, behavior: smooth ? "smooth" : "auto" });
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      go(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(-1);
    } else if (e.key === "Home") {
      e.preventDefault();
      track.current?.scrollTo({ left: 0 });
    } else if (e.key === "End") {
      e.preventDefault();
      const t = track.current;
      t?.scrollTo({ left: t.scrollWidth });
    }
  };

  // Arraste com mouse (toque usa a rolagem nativa)
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const t = track.current;
    if (!t) return;
    drag.current = { active: true, moved: false, x: e.clientX, left: t.scrollLeft, id: e.pointerId };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    const t = track.current;
    if (!d.active || !t) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 4) {
      d.moved = true;
      t.setPointerCapture(d.id);
      t.classList.add("is-dragging");
    }
    if (d.moved) t.scrollLeft = d.left - dx;
  };
  const endDrag = () => {
    const d = drag.current;
    const t = track.current;
    if (!d.active || !t) return;
    d.active = false;
    if (!d.moved) return;
    // Reativa o snap a partir da posição atual, sem salto
    const left = t.scrollLeft;
    t.classList.remove("is-dragging");
    t.scrollLeft = left;
    const pad = parseFloat(getComputedStyle(t).scrollPaddingLeft) || 0;
    const starts = Array.from(t.querySelectorAll<HTMLElement>(".exp__item")).map((li) => li.offsetLeft - pad);
    const nearest = starts.reduce((a, b) => (Math.abs(b - left) < Math.abs(a - left) ? b : a), 0);
    t.scrollTo({ left: nearest, behavior: "smooth" });
  };

  return (
    <section id="experiencias" className="exp" data-theme="light" aria-labelledby="exp-titulo">
      <div className="exp__head">
        <h2 className="section-title" id="exp-titulo">
          Experi<span className="section-title__soft">ências</span>
        </h2>
        <div className="exp__controls">
          <button type="button" className="round-btn" onClick={() => go(-1)} disabled={atStart} aria-label="Foto anterior">
            <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20">
              <path d="M19 12H6m5-6-6 6 6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button type="button" className="round-btn" onClick={() => go(1)} disabled={atEnd} aria-label="Próxima foto">
            <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20">
              <path d="M5 12h13m-5-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>

      <div
        className="exp__track"
        ref={track}
        tabIndex={0}
        role="region"
        aria-roledescription="galeria"
        aria-label="Galeria de experiências. Use as setas do teclado para navegar."
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={endDrag}
      >
        <ul className="exp__list">
          {items.map((it, i) => {
            const m = media[it.key];
            return (
              <li
                key={it.key}
                className="exp__item"
                style={{ "--ar": it.ar } as React.CSSProperties}
                aria-label={`${i + 1} de ${items.length}`}
              >
                <img
                  src={m.src}
                  srcSet={m.srcSet}
                  sizes="(min-width: 900px) 52vw, 86vw"
                  width={m.width}
                  height={m.height}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  style={{ objectPosition: it.focus }}
                  alt={it.alt}
                />
              </li>
            );
          })}
        </ul>
      </div>
      <div className="exp__progress" aria-hidden="true">
        <span ref={bar} />
      </div>
    </section>
  );
}

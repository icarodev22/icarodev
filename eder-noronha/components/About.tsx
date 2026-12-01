"use client";
import { manifesto } from "@/lib/content";
import { media } from "@/lib/media";
import { useRef } from "react";
import { gsap, MOTION_OK, useIsoLayoutEffect } from "@/lib/gsap";
import ScrollReveal from "./ScrollReveal";

export default function About() {
  const { portraitHood: p } = media;
  const [l1, l2, l3, l4, l5] = manifesto.lines;
  const ref = useRef<HTMLElement>(null);

  // A borda em onda nasce plana (não invade o hero em repouso), cresce e se acalma.
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia(el);
    mm.add(MOTION_OK, () => {
      gsap.to(".about__edge", {
        keyframes: { scaleY: [0, 1.5, 0.6] },
        ease: "none",
        scrollTrigger: { trigger: el, start: "top bottom", end: "top top", scrub: 0.5 },
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="sobre" className="about" data-theme="light" aria-labelledby="sobre-titulo" ref={ref}>
      <svg className="about__edge" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 120V64C120 30 236 14 372 30c150 18 236 68 392 70 168 2 250-62 414-74 104-8 186 10 262 34v90H0Z" />
      </svg>
      <div className="about__wrap">
        <p className="eyebrow about__eyebrow" id="sobre-titulo">
          Sobre <span aria-hidden="true">—</span> A essência
        </p>

        <ScrollReveal as="h2" className="about__lead" text={manifesto.lead} emphasis="sem filtros." floor={0.3} />

        <figure className="about__portrait">
          <span className="about__halo" aria-hidden="true" />
          <img
            src={p.src}
            srcSet={p.srcSet}
            sizes="(min-width: 900px) 34vw, 78vw"
            width={p.width}
            height={p.height}
            loading="lazy"
            decoding="async"
            alt="Retrato oficial de Eder Noronha com jaqueta azul de capuz e corrente prateada."
          />
        </figure>

        <div className="about__lines">
          <ScrollReveal className="about__line about__line--1" text={l1} />
          <ScrollReveal className="about__line about__line--2" text={l2} emphasis="surpresas." />
          <ScrollReveal className="about__line about__line--3" text={l3} />
          <ScrollReveal className="about__line about__line--4" text={l4} />
          <ScrollReveal className="about__line about__line--5" text={l5} emphasis="a saudade." />
        </div>
      </div>
    </section>
  );
}

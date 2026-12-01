"use client";
import { useRef } from "react";
import { gsap, MOTION_OK, useIsoLayoutEffect } from "@/lib/gsap";
import { media } from "@/lib/media";

/**
 * Hero — Ocean Perspective.
 * A foto se move como um bloco (escala/translação), nunca é distorcida.
 * Rolagem: pin curto, identidade sobe em outro ritmo, aproximação
 * controlada; a seção Sobre sobe com borda em onda (máscara orgânica).
 */
export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia(el);

    mm.add(MOTION_OK, () => {
      const introDelay = document.documentElement.classList.contains("is-ready") ? 0 : 0.62;

      // Entrada sincronizada com o fim do First Dive
      gsap
        .timeline({ delay: introDelay })
        .fromTo(".hero__media", { scale: 1.16 }, { scale: 1.04, duration: 1.4, ease: "power3.out" }, 0)
        .fromTo(
          ".hero__reveal",
          { yPercent: 110 },
          { yPercent: 0, duration: 0.9, ease: "power4.out", stagger: 0.08 },
          0.05,
        )
        .fromTo(".hero__fade", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.7, ease: "power2.out", stagger: 0.08 }, 0.35);

      // Rolagem: o hero fica fixo enquanto o manifesto sobe por cima,
      // com aproximação controlada e a identidade em outro ritmo.
      gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: "+=100%",
            pin: true,
            pinSpacing: false,
            scrub: 0.5,
          },
        })
        .to(".hero__zoom", { scale: 1.14 }, 0)
        .to(".hero__content", { yPercent: -22 }, 0)
        .to(".hero__content", { opacity: 0, duration: 0.35 }, 0.3);
    });

    // Deslocamento discreto com o cursor (somente ponteiro fino)
    mm.add(`${MOTION_OK} and (pointer: fine)`, () => {
      const layer = el.querySelector(".hero__parallax");
      const content = el.querySelector(".hero__content-inner");
      if (!layer || !content) return;
      const lx = gsap.quickTo(layer, "x", { duration: 1.2, ease: "power3.out" });
      const ly = gsap.quickTo(layer, "y", { duration: 1.2, ease: "power3.out" });
      const cx = gsap.quickTo(content, "x", { duration: 1.2, ease: "power3.out" });
      const cy = gsap.quickTo(content, "y", { duration: 1.2, ease: "power3.out" });
      const onMove = (e: PointerEvent) => {
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        lx(nx * -18);
        ly(ny * -12);
        cx(nx * 8);
        cy(ny * 6);
      };
      el.addEventListener("pointermove", onMove);
      return () => el.removeEventListener("pointermove", onMove);
    });

    return () => mm.revert();
  }, []);

  const { heroBoat } = media;

  return (
    <section id="inicio" className="hero" data-theme="dark" ref={root} aria-label="Eder Noronha — Daylight Experience">
      <div className="hero__media">
        <div className="hero__zoom">
          <div className="hero__parallax">
            <img
              className="hero__img"
              src={heroBoat.src}
              srcSet={heroBoat.srcSet}
              sizes="(orientation: portrait) 125vh, 100vw"
              width={heroBoat.width}
              height={heroBoat.height}
              alt="Vista aberta da lancha em movimento: o rastro branco no mar, os equipamentos de DJ no deck, um saxofonista e outras embarcações ao fundo."
              fetchPriority="high"
              loading="eager"
              decoding="async"
            />
          </div>
        </div>
      </div>
      <div className="hero__scrim" aria-hidden="true" />

      <div className="hero__content">
        <div className="hero__content-inner">
          <p className="hero__kicker">
            <span className="hero__line">
              <span className="hero__reveal">Daylight Experience</span>
            </span>
          </p>
          <h1 className="hero__title">
            <span className="hero__line">
              <span className="hero__reveal">Eder</span>
            </span>
            <span className="hero__line">
              <span className="hero__reveal">Noronha</span>
            </span>
          </h1>
          <div className="hero__aside">
            <p className="hero__quote hero__fade">A regra é sentir de verdade.</p>
            <a className="btn btn--sand hero__fade" href="#contrate">
              Agende sua experiência
              <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18">
                <path d="M5 12h13m-5-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          </div>
        </div>
      </div>

    </section>
  );
}

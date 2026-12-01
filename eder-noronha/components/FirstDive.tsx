"use client";
import { useRef } from "react";
import { gsap, prefersReducedMotion, useIsoLayoutEffect } from "@/lib/gsap";

/**
 * First Dive — abertura de ~1,1 s. Sem porcentagem nem espera artificial:
 * a assinatura sobe, a superfície se abre para cima e o hero aparece por baixo.
 * Se o JS falhar, um fallback em CSS esconde a camada (ver .dive em globals.css).
 */
export default function FirstDive() {
  const ref = useRef<HTMLDivElement>(null);

  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const done = () => {
      el.hidden = true;
      document.documentElement.classList.add("is-ready");
    };
    if (prefersReducedMotion()) {
      done();
      return;
    }
    const ctx = gsap.context(() => {
      gsap
        .timeline({ onComplete: done })
        .fromTo(".dive__word", { yPercent: 105 }, { yPercent: 0, duration: 0.42, ease: "power3.out", stagger: 0.07 })
        .fromTo(".dive__rule", { scaleX: 0 }, { scaleX: 1, duration: 0.4, ease: "power2.inOut" }, 0.1)
        .to(el, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.6, ease: "power3.inOut" }, 0.5)
        .to(".dive__inner", { yPercent: -60, opacity: 0, duration: 0.5, ease: "power2.in" }, 0.5);
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <div className="dive" ref={ref} aria-hidden="true">
      <div className="dive__inner">
        <span className="dive__mask">
          <span className="dive__word dive__word--a">Eder</span>
        </span>
        <span className="dive__mask">
          <span className="dive__word dive__word--b">Noronha</span>
        </span>
        <span className="dive__rule" />
      </div>
    </div>
  );
}

"use client";
import { useRef, type ElementType } from "react";
import { gsap, MOTION_OK, useIsoLayoutEffect } from "@/lib/gsap";

type Props = {
  text: string;
  /** Trecho final destacado em itálico (precisa estar no fim do texto). */
  emphasis?: string;
  as?: ElementType;
  className?: string;
  /** Opacidade mínima: mantém a leitura mesmo antes da revelação. */
  floor?: number;
};

/**
 * Scroll Reveal personalizado (base: React Bits — Scroll Reveal).
 * As palavras ganham intensidade conforme a rolagem; o piso de opacidade
 * e o desfoque mínimo preservam a legibilidade. Em movimento reduzido,
 * o texto aparece inteiro, sem animação.
 */
export default function ScrollReveal({ text, emphasis, as: Tag = "p", className = "", floor = 0.24 }: Props) {
  const ref = useRef<HTMLElement>(null);

  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const words = el.querySelectorAll(".sr-word");
      gsap.fromTo(
        words,
        { opacity: floor, filter: "blur(2px)", yPercent: 14 },
        {
          opacity: 1,
          filter: "blur(0px)",
          yPercent: 0,
          ease: "none",
          stagger: 0.06,
          scrollTrigger: { trigger: el, start: "top 88%", end: "bottom 58%", scrub: 0.4 },
        },
      );
    });
    return () => mm.revert();
  }, [floor]);

  const plain = emphasis && text.endsWith(emphasis) ? text.slice(0, -emphasis.length) : text;
  const em = emphasis && text.endsWith(emphasis) ? emphasis : "";

  const render = (chunk: string, keyPrefix: string) =>
    chunk
      .split(/(\s+)/)
      .filter(Boolean)
      .map((w, i) =>
        /^\s+$/.test(w) ? (
          " "
        ) : (
          <span className="sr-word" key={`${keyPrefix}${i}`}>
            {w}
          </span>
        ),
      );

  return (
    <Tag ref={ref} className={`scroll-reveal ${className}`}>
      {render(plain, "p")}
      {em && <em className="scroll-reveal__em">{render(em, "e")}</em>}
    </Tag>
  );
}

"use client";
import { useEffect, useRef } from "react";
import { gsap, MOTION_OK, useIsoLayoutEffect } from "@/lib/gsap";
import { heroVideo, media } from "@/lib/media";

/**
 * Hero — Ocean Perspective.
 * Vídeo em loop, mudo e sem controles; a fotografia original fica por baixo
 * como fallback (enquanto o vídeo carrega, se o autoplay for bloqueado, com
 * movimento reduzido ou economia de dados).
 *
 * Rolagem: a mídia fica em camada fixa recortada pelo próprio hero
 * (clip-path), então parece parada enquanto a seção Sobre sobe por cima com a
 * borda em onda. Sem pin do ScrollTrigger, que travava a camada no iOS Safari.
 * A mídia se move sempre como um bloco (escala/translação), nunca é distorcida.
 */
export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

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

      // Rolagem: aproximação controlada e identidade em ritmo mais lento que a página.
      gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: 0.5 },
        })
        .to(".hero__zoom", { scale: 1.14 }, 0)
        .to(".hero__content", { yPercent: 38 }, 0)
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

  // Fora da tela, a camada fixa deixa de ser pintada (economiza GPU no mobile).
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => el.classList.toggle("is-away", !e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Vídeo: escolhe o enquadramento (desktop/mobile) e o formato suportado,
  // só toca enquanto o hero está visível.
  useEffect(() => {
    const v = videoRef.current;
    const el = root.current;
    const hv = heroVideo;
    if (!v || !el || !hv) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const portrait = window.matchMedia("(max-aspect-ratio: 1/1)");
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (reduce.matches || conn?.saveData) return;

    v.muted = true;
    v.defaultMuted = true;
    v.setAttribute("muted", "");
    v.playsInline = true;
    const mp4 = v.canPlayType('video/mp4; codecs="avc1.640029"') !== "";
    let visible = true;
    let current = "";

    // No desktop, o vídeo pede a identidade à esquerda (o Morro do Pico fica à direita).
    // Aplicado por trás do First Dive; se o vídeo falhar, volta à composição da foto.
    el.classList.add("hero--video");
    const fallback = () => {
      v.classList.remove("is-playing");
      el.classList.remove("hero--video");
    };
    const play = () => {
      v.play().catch((err: DOMException) => {
        // NotAllowedError: autoplay bloqueado (ex.: modo de economia de energia no iOS)
        if (err?.name === "NotAllowedError") fallback();
      });
    };
    const choose = () => {
      const variant = portrait.matches ? hv.mobile : hv.desktop;
      const url = mp4 ? variant.mp4 : variant.webm;
      if (url === current) return;
      current = url;
      v.classList.remove("is-playing");
      v.src = url;
      v.load();
      if (visible) play();
    };
    const onPlaying = () => {
      el.classList.add("hero--video");
      v.classList.add("is-playing");
    };
    v.addEventListener("playing", onPlaying);
    v.addEventListener("error", fallback);
    choose();
    portrait.addEventListener("change", choose);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) play();
      else v.pause();
    });
    io.observe(el);
    const onVisibility = () => {
      if (document.hidden) v.pause();
      else if (visible) play();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      io.disconnect();
      portrait.removeEventListener("change", choose);
      document.removeEventListener("visibilitychange", onVisibility);
      v.removeEventListener("playing", onPlaying);
      v.removeEventListener("error", fallback);
      v.pause();
      v.removeAttribute("src");
      v.load();
      el.classList.remove("hero--video");
    };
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
            {heroVideo && (
              <video
                ref={videoRef}
                className="hero__video"
                muted
                loop
                playsInline
                autoPlay={false}
                preload="none"
                disablePictureInPicture
                disableRemotePlayback
                aria-hidden="true"
                tabIndex={-1}
              />
            )}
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

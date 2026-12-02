"use client";
import { useEffect, useRef, useState } from "react";
import { presskit, videos } from "@/lib/content";
import { media } from "@/lib/media";

type Video = (typeof videos)[number];

function VideoCard({ video, index }: { video: Video; index: number }) {
  const [playing, setPlaying] = useState(false);
  const [thumbOk, setThumbOk] = useState(true);
  const playRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef(false);
  const thumbRef = useRef<HTMLImageElement>(null);

  // A miniatura pode falhar antes da hidratação; confere o estado ao montar.
  useEffect(() => {
    const img = thumbRef.current;
    if (img && img.complete && img.naturalWidth <= 120) setThumbOk(false);
  }, []);

  useEffect(() => {
    if (playing) closeRef.current?.focus();
    else if (restoreFocus.current) {
      restoreFocus.current = false;
      playRef.current?.focus();
    }
  }, [playing]);

  const stop = () => {
    restoreFocus.current = true;
    setPlaying(false);
  };

  return (
    <article className={`video video--${index + 1}`} aria-labelledby={`video-${video.id}`}>
      <div className="video__frame" onKeyDown={(e) => e.key === "Escape" && playing && stop()}>
        {playing ? (
          <>
            {/* Player montado apenas após o clique: nenhum áudio antes disso. */}
            <iframe
              className="video__iframe"
              src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0&playsinline=1&modestbranding=1`}
              title={`${video.title} — Eder Noronha no YouTube`}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
            <button ref={closeRef} type="button" className="video__close" onClick={stop}>
              Fechar vídeo
            </button>
          </>
        ) : (
          <button ref={playRef} type="button" className="video__cover" onClick={() => setPlaying(true)} aria-label={`Reproduzir ${video.title}`}>
            {thumbOk && (
              // Miniatura oficial servida pelo YouTube. Se não carregar, fica a capa tipográfica.
              <img
                ref={thumbRef}
                className="video__thumb"
                src={`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`}
                alt=""
                loading="lazy"
                decoding="async"
                onError={() => setThumbOk(false)}
                onLoad={(e) => {
                  // O YouTube devolve um placeholder de 120 px quando a miniatura não existe.
                  if ((e.currentTarget as HTMLImageElement).naturalWidth <= 120) setThumbOk(false);
                }}
              />
            )}
            <span className="video__label" aria-hidden="true">
              {video.eyebrow && <span className="video__eyebrow">{video.eyebrow}</span>}
              <span className="video__name">{video.title}</span>
            </span>
            <span className="video__play" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="22" height="22">
                <path d="M8 5.5v13l11-6.5-11-6.5Z" fill="currentColor" />
              </svg>
            </span>
          </button>
        )}
      </div>
      <div className="video__meta">
        <h3 className="video__title sr-only" id={`video-${video.id}`}>
          {video.title}
        </h3>
        <a className="text-link" href={video.url} target="_blank" rel="noopener noreferrer">
          Assistir no YouTube
          <span className="sr-only"> (abre em nova aba)</span>
          <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16">
            <path d="M7 17 17 7M9 7h8v8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </a>
      </div>
    </article>
  );
}

function PresskitCard() {
  // Capa: fotografia da galeria Experiências com o artista em foco na cabine.
  const { expBooth: p } = media;
  return (
    <article className="video video--presskit" aria-labelledby="presskit-titulo">
      <div className="video__frame">
        <a
          className="video__cover"
          href={presskit.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${presskit.title} — ${presskit.cta} (abre em nova aba)`}
        >
          <img
            className="video__thumb video__thumb--presskit"
            src={p.src}
            srcSet={p.srcSet}
            sizes="(min-width: 900px) 46vw, 92vw"
            width={p.width}
            height={p.height}
            loading="lazy"
            decoding="async"
            alt=""
          />
          <span className="video__label" aria-hidden="true">
            <span className="video__name">{presskit.title}</span>
          </span>
          <span className="video__play video__play--link" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22">
              <path d="M7 17 17 7M9 7h8v8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </a>
      </div>
      <div className="video__meta">
        <h3 className="video__title sr-only" id="presskit-titulo">
          {presskit.title}
        </h3>
        <a className="text-link" href={presskit.url} target="_blank" rel="noopener noreferrer">
          {presskit.cta}
          <span className="sr-only"> (abre em nova aba)</span>
          <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16">
            <path d="M7 17 17 7M9 7h8v8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </a>
      </div>
    </article>
  );
}

export default function Performance() {
  return (
    <section id="midia" className="perf" data-theme="light" aria-labelledby="midia-titulo">
      <div className="perf__wrap">
        <h2 className="section-title perf__title" id="midia-titulo">
          Mídia
        </h2>
        <div className="perf__grid">
          {videos.map((v, i) => (
            <VideoCard key={v.id} video={v} index={i} />
          ))}
          <PresskitCard />
        </div>
      </div>
    </section>
  );
}

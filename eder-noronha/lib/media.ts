import manifest from "./media-manifest.json";
import videoManifest from "./video-manifest.json";

export type Media = {
  src: string;
  srcSet: string;
  width: number;
  height: number;
};

type Key = keyof typeof manifest;

function build(key: Key): Media {
  const m = manifest[key];
  const files = m.files;
  return {
    src: `/img/${files[files.length - 1].name}`,
    srcSet: files.map((f) => `/img/${f.name} ${f.w}w`).join(", "),
    width: m.width,
    height: m.height,
  };
}

export const media = {
  heroBoat: build("hero-boat"),
  portraitHood: build("portrait-hood"),
  portraitPresskit: build("portrait-presskit"),
  portraitBlack: build("portrait-black"),
  expDeckCrowd: build("exp-deck-crowd"),
  expBoatDecks: build("exp-boat-decks"),
  expDance: build("exp-dance"),
  expBooth: build("exp-booth"),
};

export type MediaKey = keyof typeof media;

// Vídeo do hero (gerado por scripts/optimize-video.mjs). Enquanto não houver
// arquivo, o valor é null e o hero mostra a fotografia.
export type VideoSource = { mp4: string; webm: string; width: number; height: number };
export type HeroVideo = { desktop: VideoSource; mobile: VideoSource } | null;

export const heroVideo = videoManifest.hero as HeroVideo;

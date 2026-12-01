import manifest from "./media-manifest.json";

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
  expDeckCrowd: build("exp-deck-crowd"),
  expBoatDecks: build("exp-boat-decks"),
  expDance: build("exp-dance"),
  expBooth: build("exp-booth"),
};

export type MediaKey = keyof typeof media;

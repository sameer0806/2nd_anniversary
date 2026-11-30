// ─────────────────────────────────────────────────────────────
//  Photo memories
//  Image URLs come from client/.env:  VITE_MEMORY_IMAGE_1 ... _6
//  (Google Drive share links work; set the file to "Anyone with the link").
//
//  To add a 7th photo:
//   1. add VITE_MEMORY_IMAGE_7=... to client/.env
//   2. (optional) give it a caption / aspect below
//   3. place it next to a paragraph in `placements`
// ─────────────────────────────────────────────────────────────

const env = import.meta.env;

const captions = {
  1: '',
  2: '',
  3: '',
  4: '',
  5: '',
  6: '',
};

// CSS aspect-ratio per photo. Default is a portrait 4 / 5.
const aspects = {
  // 2: '1 / 1',
  // 5: '5 / 4',
};

const found = Object.keys(env)
  .map((k) => /^VITE_MEMORY_IMAGE_(\d+)$/.exec(k))
  .filter(Boolean)
  .map((m) => Number(m[1]));

const COUNT = Math.max(6, ...found);

export const memories = Array.from({ length: COUNT }, (_, i) => {
  const n = i + 1;
  return {
    n,
    src: env[`VITE_MEMORY_IMAGE_${n}`] || '',
    caption: captions[n] ?? 'Add a caption here',
    aspect: aspects[n] ?? '4 / 5',
  };
});

// Which letter paragraph (by id, see server/letter.js) each photo floats beside.
// Frames alternate left / right automatically.
export const placements = {
  p4: 1,
  p5: 2,
  p9: 3,
  p10: 4,
  p12: 5,
  p13: 6,
};

export const getMemory = (n) => memories.find((m) => m.n === n);

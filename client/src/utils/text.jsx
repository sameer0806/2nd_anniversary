const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Wraps configured phrases in a highlight span. Never alters the wording. */
export function highlight(text, phrases = []) {
  if (!phrases.length) return text;
  const re = new RegExp(`(${phrases.map(escapeRe).join('|')})`, 'g');
  return text.split(re).map((part, i) =>
    phrases.includes(part) ? (
      <span key={i} className="hl">
        {part}
      </span>
    ) : (
      part
    )
  );
}

const EMOJI = /(\p{Extended_Pictographic}️?)/u;

/** Gold gradient text that leaves emoji alone (background-clip would blank them). */
export function GradientText({ text }) {
  return text.split(EMOJI).map((part, i) => {
    if (!part) return null;
    return EMOJI.test(part) ? (
      <span key={i}>{part}</span>
    ) : (
      <span key={i} className="text-gold-gradient">
        {part}
      </span>
    );
  });
}

// The letter lives only on the server and is served after authentication.
// Each entry is one block. `emphasis` marks a block for special typography.
// Text is kept exactly as written. Photo positions are configured on the client.

export const letter = [
  { id: 'p1', text: '' },
  { id: 'p2', text: 'HAPPY 2ND ANNIVERSARY MY PRECIOUS !! ❤️❤️', emphasis: 'shout' },
  { id: 'p3', text: 'I LOVEEEE YOUUUUU, MWAAAHHHH.', emphasis: 'shout' },
  { id: 'p4', text: "wowww, TWO WHOLE YEARS. it's actually crazy how time flies!!" },
  {
    id: 'p5',
    text: "we never expected our lil friendship to turn into something this beautiful, did we? and now look at us. this is probably us at some of our happiest times, lovieeee. (nice ass btw 🤭)",
  },
  {
    id: 'p6',
    text: "ummmmm, you know i'll always love you, but once again, even after all this time, after seeing all the different shades of each other, after all the little ups and downs, i can still very proudly say that...",
  },
  { id: 'p7', text: 'I LOVE YOU TO THE NEVER-ENDING STARS AND BACKKKK. 🌟', emphasis: 'stars' },
  { id: 'p8', text: "(you're my brightest star btw, mwaaahhh.)", emphasis: 'aside' },
  {
    id: 'p9',
    text: "and of course, no matter what you do, what you say, or what kind of day we're having, i hope you never doubt how much i love you. my love for you isn't going anywhere, babyyy. i don't need everything to be perfect to love you. i just want us, with all our little imperfections, silly arguments, random conversations, endless teasing and everything in between.",
  },
  {
    id: 'p10',
    text: "i hope we stay together like this for an eternity. i want to experience so many more anniversaries with you, make countless more memories, laugh at the dumbest things, annoy the hell out of each other and still find our way back to those little moments where it's just us being us.",
  },
  {
    id: 'p11',
    text: "i genuinely don't want to lose you. i can't imagine what my life would look like without you in it, and honestly, i don't even want to imagine it. you've become such a beautiful part of my life, and i'm so, so grateful that our little friendship somehow brought us here.",
  },
  {
    id: 'p12',
    text: "i don't know what the next years have in store for us, but i do know one thing: i want to spend them with you. through the good days, the bad days, the chaotic days and all the ordinary ones in between.",
  },
  {
    id: 'p13',
    text: 'here\'s to us, Loviee. to two years of loving each other, and hopefully a lifetime more.',
    emphasis: 'toast',
  },
  { id: 'f1', text: 'I LOVE YOUUUUU SO SO MUCHHHH.', finale: true },
  { id: 'f2', text: 'HAPPY ANNIVERSARY BUDDAKURTHIII ❤️', finale: true },
  { id: 'f3', text: '', finale: true },
];

// Phrases that get the champagne underline treatment. Matched exactly against
// the text above. Kept on the server so no part of the letter ships in public JS.
export const highlights = [
  'TWO WHOLE YEARS',
  'our lil friendship',
  'all our little imperfections',
  "i genuinely don't want to lose you",
  'i want to spend them with you',
  'a lifetime more',
];

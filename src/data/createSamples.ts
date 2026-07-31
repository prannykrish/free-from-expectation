/**
 * Front-end-only sample works for the Create section — writing, film, music.
 * Same idea as the journal samples: real ids + full detail content so they're
 * clickable into the project page, never written to the database, and gone the
 * moment PREVIEW_SAMPLES is turned off in Create.tsx.
 */

export type CreateSample = {
  id: string;
  title: string;
  description: string;
  category: "writing" | "film" | "music";
  cover_image_url: string | null;
  year: number;
  award?: string;
  detail_content: string; // HTML, rendered on the project page
  sample: true;
};

const img = (seed: string) => `https://picsum.photos/seed/${seed}/1200/800`;

export const CREATE_SAMPLES: CreateSample[] = [
  // ── Writing ─────────────────────────────────────────────────────────────
  {
    id: "w-saltwater",
    title: "Saltwater",
    description: "A novel about a family that only tells the truth underwater.",
    category: "writing",
    cover_image_url: img("saltwater"),
    year: 2026,
    award: "In progress · first 30k words",
    detail_content: `
<p>Saltwater began as a single image I couldn't put down: a family that can only say what it means while holding its breath at the bottom of a pool. Above the surface they perform the life everyone expects. Below it, for as long as their lungs allow, they're honest.</p>
<h2>What it's really about</h2>
<p>It's a book about the cost of the surface — the enormous, daily effort of being who you're supposed to be — and what a few seconds of truth are worth when you have to come up for air. I'm writing it slowly, on purpose. I'd rather it be alive than finished.</p>
<blockquote>Everyone in this family can hold their breath a long time. That's the tragedy and the love story both.</blockquote>
<p>Thirty thousand words in, I've thrown away nearly that many. The draft I'm keeping is worse and truer than the one I deleted, which is the only sign I trust anymore.</p>
`,
    sample: true,
  },
  {
    id: "w-stopped-performing",
    title: "The year I stopped performing",
    description: "An essay on quitting the version of myself other people applauded.",
    category: "writing",
    cover_image_url: img("performingessay"),
    year: 2025,
    award: "Notable mention · essay prize",
    detail_content: `
<p>For most of my life I was excellent at being whoever the room needed. It got me applause, and the applause got me lost. This essay is about the year I stopped — and how much quieter, and how much more mine, things got afterward.</p>
<p>I don't think performance is a sin. I think it's a debt. You borrow approval against a self you're slowly giving away, and the interest is loneliness. The essay tries to say that plainly, without the safety of irony.</p>
<blockquote>The opposite of performing isn't honesty. It's risk.</blockquote>
`,
    sample: true,
  },
  {
    id: "w-letters",
    title: "Letters to no one",
    description: "A short collection — things I needed to write but no one needed to receive.",
    category: "writing",
    cover_image_url: null,
    year: 2024,
    detail_content: `
<p>A small collection of letters written to people who will never read them: a future child, a stranger on a train, the version of me that almost didn't make a decision that changed everything. Writing with no audience turned out to be the most honest writing I've done.</p>
<p>I'm including it here not because it's polished, but because it's where I learned that the page is a place to find out what you actually think.</p>
`,
    sample: true,
  },

  // ── Film ────────────────────────────────────────────────────────────────
  {
    id: "f-thirty-nine-springs",
    title: "Thirty-Nine Springs",
    description: "A short film about a woman who plants a tree for every year she was told to stay small.",
    category: "film",
    cover_image_url: img("thirtyninesprings"),
    year: 2026,
    award: "Official Selection · two festivals",
    detail_content: `
<p>Thirty-Nine Springs follows a woman who, at thirty-nine, begins planting one tree for every year she spent being who she was told to be. No dialogue explains it. You just watch a field slowly fill, and understand.</p>
<h2>Why I made it</h2>
<p>I wanted to film the quiet kind of courage — the kind nobody throws a parade for. There's no villain. There's just a person and a shovel and the years, and the slow, stubborn act of taking them back.</p>
<blockquote>Film is the closest I've found to handing someone else your eyes for a while.</blockquote>
<p>Shot over a single spring with a tiny crew and too little money, which is to say: the right amount.</p>
`,
    sample: true,
  },
  {
    id: "f-long-way-home",
    title: "The Long Way Home",
    description: "A documentary chasing people who left the life they were handed.",
    category: "film",
    cover_image_url: img("longwayhome"),
    year: 2025,
    detail_content: `
<p>A documentary in pieces — short portraits of people who walked away from the life that was chosen for them. A doctor who became a fisherman. A daughter who refused the marriage. A man who learned to dance at sixty.</p>
<p>It's the clearest statement of why I make anything: to find the people living free from expectation, and let them be seen.</p>
`,
    sample: true,
  },
  {
    id: "f-static",
    title: "Static",
    description: "An experimental short shot entirely in the second before a decision.",
    category: "film",
    cover_image_url: img("staticfilm"),
    year: 2024,
    detail_content: `
<p>Static stretches a single second — the breath before someone makes the choice that changes their life — into four minutes. A study in the texture of hesitation.</p>
<p>A technical experiment more than a story, but it taught me that the most cinematic thing in the world is a person about to be brave.</p>
`,
    sample: true,
  },

  // ── Music ───────────────────────────────────────────────────────────────
  {
    id: "m-paper-houses",
    title: "Paper Houses",
    description: "An EP about the homes we build out of other people's expectations.",
    category: "music",
    cover_image_url: img("paperhouses"),
    year: 2026,
    detail_content: `
<p>Five songs about the houses we build out of other people's expectations — how warm they look from the street, and how little air there is inside. The whole EP was scored as a feeling first; the lyrics came last, written toward a sound I could already hear.</p>
<blockquote>Music gets to the feeling before the words can explain it.</blockquote>
<p>Recorded mostly at night, mostly in one room, mostly first takes.</p>
`,
    sample: true,
  },
  {
    id: "m-lowlight",
    title: "Lowlight",
    description: "A single written at mile twenty of a marathon, in my head.",
    category: "music",
    cover_image_url: img("lowlight"),
    year: 2025,
    detail_content: `
<p>I wrote the bones of Lowlight in my head somewhere around mile twenty of a marathon — that strange, lucid place where the voice telling you to stop and the voice telling you to keep going finally go quiet at the same time.</p>
<p>It's a song about that silence, and how hard it is to earn.</p>
`,
    sample: true,
  },
  {
    id: "m-empty-room",
    title: "Score for an Empty Room",
    description: "An instrumental piece meant to be played to no audience.",
    category: "music",
    cover_image_url: null,
    year: 2024,
    detail_content: `
<p>An instrumental written to be played in an empty room — no audience, no applause, no performance. Just the sound itself, accountable to nothing. It's the most honest thing I've recorded, precisely because no one was meant to hear it.</p>
`,
    sample: true,
  },
];

export const findCreateSample = (id: string) =>
  CREATE_SAMPLES.find((s) => s.id === id);

/**
 * Front-end-only sample journal entries — used while building so the Journal
 * and the post page can be reviewed before real content exists. These are NOT
 * in the database, so there's nothing to clean up; they disappear when
 * PREVIEW_SAMPLES is turned off in Journal.tsx. Each has a real slug and full
 * content, so they're clickable and render through the normal post page.
 *
 * Note the in-content links (e.g. to /blog/mile-20) — that's the cross-linking
 * idea: a mention inside one story jumps straight to the story behind it.
 */

export type JournalSample = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  published_at: string;
  cover_image_url: string | null;
  content: string;
  sample: true;
};

const img = (seed: string) => `https://picsum.photos/seed/${seed}/1200/800`;

export const JOURNAL_SAMPLES: JournalSample[] = [
  {
    id: "s1",
    slug: "what-a-bike-taught-me-about-plot",
    title: "What 18 hours on a bike taught me about plot",
    excerpt:
      "Endurance and storytelling turn out to be the same problem — both are about who you become at the part where it stops being fun.",
    category: "Ironman",
    published_at: "2026-05-30",
    cover_image_url: img("ironbike"),
    content: `
<p>The first four hours on the bike are a lie. You feel strong, the road is kind, and you start to believe the story you're telling yourself: that this is going to be fine. Every beginning lies like this. So does every first chapter.</p>
<p>Then the middle arrives, and the middle is where everyone quits.</p>
<h2>The sag is the point</h2>
<p>Writers have a word for the part of a story where the energy drains out and the reader starts checking how many pages are left — the <em>sag</em>. On a long course it's somewhere around hour nine: no finish line in sight, the start line far enough back that it doesn't count anymore. Just you and the next pedal stroke.</p>
<p>I used to think the sag was a flaw to be edited out. Now I think it's the entire point. The sag is where the character is decided — in a book and in a body. Nobody becomes anyone in the exciting parts. You become someone in the boring, painful middle, when the only thing carrying you is a decision you already made.</p>
<blockquote>A plot is just a body deciding, over and over, whether to keep going.</blockquote>
<p>That's the same voice I'd meet again later, on foot, at <a href="/blog/mile-20">mile 20 of a marathon</a> — the one that tells you to stop and calls it wisdom. The bike taught me not to argue with it. You don't win that argument. You just keep pedaling until it gets bored and leaves.</p>
<p>I came home and cut the clever parts out of a draft I'd been protecting for months. What was left was slower, quieter, and true. The reader, like the rider, doesn't need to be entertained the whole way. They need a reason to stay in the middle. Give them that, and they'll follow you anywhere.</p>
`,
    sample: true,
  },
  {
    id: "s2",
    slug: "the-woman-who-left",
    title: "The woman who left",
    excerpt:
      "On meeting someone quietly braver than any record-holder I've shared a start line with.",
    category: "People",
    published_at: "2026-05-18",
    cover_image_url: img("sheleft"),
    content: `
<p>I've stood on start lines next to people who run across deserts. I've met someone training to row an ocean alone. And the bravest person I've met this year did something the world will never put on a poster: she said no to the life that was chosen for her, at a dinner table, out loud.</p>
<p>She grew up in a house where the script was written before she could read it. Be quiet. Be agreeable. Marry the right person, study the right thing, want the right wants. Twenty-two years of training so thorough that the hardest voice to disobey wasn't her family's — it was the one in her own head that had learned to speak in their words.</p>
<h2>Loud stories and quiet ones</h2>
<p>We celebrate the loud kind of courage because it's easy to photograph. A summit. A finish line. A continent crossed. But the quiet kind costs just as much, and usually more — because there's no medal, no crowd, no proof afterward that you were brave. There's only the silence at the table and the long walk home in your own mind.</p>
<blockquote>Crossing an ocean is insane. So is telling the truth at dinner. If you know what they cost, they're the same size.</blockquote>
<p>This is the whole idea, really — the reason any of this exists. <em>Free from expectation</em> was never about extreme feats. The feats are just my loud, particular way of practicing something everyone has to practice: the courage to live the story that's actually yours.</p>
<p>She works her dream job now. She'd tell you it isn't a triumphant story, that some days it still feels like a betrayal she has to re-choose. I think that's exactly why it matters. She didn't break free once. She breaks free every morning. That's not a record. That's a life.</p>
`,
    sample: true,
  },
  {
    id: "s3",
    slug: "stories-afraid-of-the-reader",
    title: "Why most stories are afraid of the reader",
    excerpt:
      "Notes from a month buried in narrative theory, and the one idea I can't shake.",
    category: "Storytelling",
    published_at: "2026-05-04",
    cover_image_url: img("narrative"),
    content: `
<p>I spent a month reading everything I could find about how stories work — old craft books, screenwriting bibles, dense academic things about narrative structure. I came out the other side with one conviction that won't leave me: most stories are afraid of their reader.</p>
<p>They over-explain. They flinch. They flatten a strange, specific truth into a shape they think will be liked. You can feel the fear in the prose — the writer hedging, reaching for your approval instead of your attention.</p>
<h2>Trust is the technique</h2>
<p>The stories that last do the opposite. They trust you to keep up. They leave the silence in. They let a moment be uncomfortable without rushing to resolve it. The <a href="/blog/the-score-before-the-scene">composers I admire</a> do the same thing — they'll hold a dissonant chord far longer than feels safe, because the holding is the feeling.</p>
<blockquote>Respect for the reader isn't a nicety. It's the whole craft.</blockquote>
<p>It maps onto life too neatly to ignore. Living free from expectation is, in a way, refusing to flinch at <em>your own</em> audience — the family, the timeline, the imagined crowd you're secretly writing your life toward. The brave version of a life, like the brave version of a story, stops asking to be liked and starts telling the truth.</p>
<p>I don't always manage it. But now, when a sentence or a decision feels safe, I treat the safety as a warning. Somewhere in there I've stopped trusting the reader. And the reader always knows.</p>
`,
    sample: true,
  },
  {
    id: "s4",
    slug: "country-27",
    title: "Country no. 27, and the cost of seeing",
    excerpt: "What travel keeps refusing to let me romanticize.",
    category: "Travel",
    published_at: "2026-04-21",
    cover_image_url: img("country27"),
    content: `
<p>The goal is every country in the world. I'm twenty-seven in. And the thing nobody tells you about a number like that is how quickly it can turn seeing into collecting.</p>
<p>For a while I was doing it wrong. Arriving, photographing, ticking the box, leaving — accumulating countries the way some people accumulate followers. A map filling in with color and emptying out of meaning.</p>
<h2>Slow enough to be changed</h2>
<p>Country twenty-seven broke that. I stayed longer than the plan, in a town that wasn't on any list, with people who had no reason to be kind to me and were anyway. I left different. Not informed — <em>different</em>. And I realized the only travel worth counting is the kind that costs you something: a belief, a certainty, a comfortable assumption you walked in with.</p>
<blockquote>Seeing the world is easy. Letting it see you back is the expensive part.</blockquote>
<p>This is the same trap as the <a href="/blog/i-deleted-the-first-draft">first draft I deleted</a> — motion that looks like progress and protects you from the real work. A hundred countries seen from behind a phone is a smaller life than one town you actually let in.</p>
<p>So I'm keeping the goal but changing the scoring. A country only counts when it changes me. By that math I'm somewhere short of twenty-seven, and finally, honestly on my way.</p>
`,
    sample: true,
  },
  {
    id: "s5",
    slug: "i-deleted-the-first-draft",
    title: "I deleted the first draft on purpose",
    excerpt:
      "A small, deliberate act of freedom from my own expectations.",
    category: "Process",
    published_at: "2026-04-09",
    cover_image_url: img("firstdraft"),
    content: `
<p>Forty thousand words. Eight months. I selected all of it and deleted it, and then I sat there feeling lighter than I had in a year.</p>
<p>It wasn't a bad draft. That was the problem. It was <em>competent</em> — exactly the book I was expected to write, the safe one, the one that would have been fine. And fine is the most dangerous thing a story can be, because nobody ever argues with it. It just quietly fails to matter.</p>
<h2>Killing the expected version</h2>
<p>The draft was full of other people's voices: what would sell, what would be respectable, what the version of me from five years ago thought a real writer sounds like. Deleting it wasn't despair. It was the first genuinely free thing I'd done on the project — a refusal to keep something just because it cost me to make it.</p>
<blockquote>Sunk cost is just expectation wearing the mask of effort.</blockquote>
<p>The second draft is worse, technically. It's also alive. It says things the first one was too well-behaved to say. The same instinct shows up in every avenue I care about — on the bike, on the page, in a passport — this suspicion of the version that's merely <em>fine.</em></p>
<p>I don't recommend deleting your work. I recommend asking, honestly, whether you're protecting it because it's good or because it was hard. Those are not the same question, and only one of them sets you free.</p>
`,
    sample: true,
  },
  {
    id: "s6",
    slug: "the-score-before-the-scene",
    title: "The score before the scene",
    excerpt: "Composing the feeling first, then writing toward it.",
    category: "Music",
    published_at: "2026-03-28",
    cover_image_url: img("scorescene"),
    content: `
<p>I've started writing the music before the scene. It sounds backwards. It's the most useful thing I've learned about storytelling in a year.</p>
<p>If I can compose the feeling first — eight bars that hold the exact ache a scene is supposed to land — then the words have somewhere to go. The melody becomes a target. I'm no longer guessing what the moment should feel like; I'm writing toward something I can already hear.</p>
<h2>Feeling is the structure</h2>
<p>Most of the time we build the other way around: plot first, emotion bolted on at the end like a decoration. But the audience doesn't remember your plot. They remember how a thing felt. Lead with the feeling and the structure organizes itself underneath it, the way a <a href="/blog/stories-afraid-of-the-reader">story that trusts its reader</a> does.</p>
<blockquote>Write the feeling first. The events are just the route you take to get there.</blockquote>
<p>It's changed how I think about days, too, not just scenes. Decide how you want a life to <em>feel</em>, and the choices stop being a list of shoulds and start being a route toward a sound you can already hear. The score before the scene. The feeling before the plan.</p>
<p>I'm not sure it works for everyone. But the next time a chapter feels flat, try scoring it before you fix it. Find the eight bars. Then write until the words deserve them.</p>
`,
    sample: true,
  },
  {
    id: "s7",
    slug: "mile-20",
    title: "Mile 20, and the voice that tells you to stop",
    excerpt:
      "The marathon taught me that the voice is always there. You just stop negotiating with it.",
    category: "Process",
    published_at: "2026-03-12",
    cover_image_url: img("mile20"),
    content: `
<p>Everyone warns you about mile 20. They tell you the body runs out of fuel, that the real race starts there. What they don't tell you is that the failure is a <em>voice</em>, and that it's a reasonable one.</p>
<p>It doesn't scream. It reasons. It says: you've proven your point, you can stop now, this is wisdom, not weakness. It is the most persuasive voice you will ever hear, because it is your own, and it only wants you to be comfortable.</p>
<h2>Stop negotiating</h2>
<p>For three marathons I tried to argue with it. I'd marshal reasons, bargain, promise myself things. I lost every time, because you cannot out-argue a part of yourself whose entire job is to want less for you. The fourth time, I just stopped negotiating. I heard it, I said <em>I know</em>, and I kept running. That was it. That was the whole secret.</p>
<blockquote>You don't silence the voice that wants you small. You stop treating it as a question.</blockquote>
<p>It's the same voice I'd later recognize on <a href="/blog/what-a-bike-taught-me-about-plot">the bike</a>, and in a quieter register at the dinner tables of people deciding whether to live their own lives. The voice of expectation always sounds like sense. That's its trick.</p>
<p>Mile 20 didn't make me stronger. It made me better at recognizing the voice — on the road, on the page, anywhere a smaller, safer version of me makes its very reasonable case. I know that one now. I don't argue. I just keep going.</p>
`,
    sample: true,
  },
];

export const findJournalSample = (slug: string) =>
  JOURNAL_SAMPLES.find((s) => s.slug === slug);

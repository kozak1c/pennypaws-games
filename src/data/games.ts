// Every game the site names, in the order it lists them. Squishy Bop! has its own fuller page; the other
// games share one page layout, with a Google Play button once their store page is public (Early Access)
// and "Coming soon" before that.
//
// Which games are named, and each one's name, tagline and status, come from the feed
// (src/data/feed.json): a game is here only while the feed names it. The words and art below are
// the site's own. They never type a count: write {fact_name} and the feed's value is filled in,
// and any number they do state must be among the game's facts (see catalog.ts).
import type { ImageMetadata } from 'astro';
import {
  agesWords,
  checkNumbers,
  earlyAccessFact,
  feedGames,
  fill,
  gameStage,
  playButton,
  saidOfGame,
  smart,
  squishyBop,
  stageWords,
  type GameStage,
  type Pic,
} from './catalog';

const art = import.meta.glob<{ default: ImageMetadata }>('../assets/games/**/*.{webp,png}', { eager: true });
const img = (path: string): ImageMetadata => {
  const hit = art[`../assets/games/${path}`];
  if (!hit) throw new Error(`Missing image: src/assets/games/${path}`);
  return hit.default;
};

const clips = import.meta.glob<string>('../assets/games/**/play.mp4', { eager: true, query: '?url', import: 'default' });
const clip = (id: string): string => {
  const hit = clips[`../assets/games/${id}/play.mp4`];
  if (!hit) throw new Error(`Missing clip: src/assets/games/${id}/play.mp4`);
  return hit;
};

/** A game's "See it played" strip: one clip of real play, then captioned screenshots. */
export interface Played {
  clip: string;
  poster: ImageMetadata;
  /** What happens in the clip, for people who cannot see it. */
  label: string;
  caption: string;
  shots: (Pic & { caption: string })[];
}

export interface GameCard {
  id: string;
  name: string;
  tagline: string;
  stage: GameStage;
  status: string;
  /** Who it is for, in a few words, where that is not young children. Shown on the game's card. */
  forWhom?: string;
  icon: Pic;
  feature: Pic;
}

export interface SoonGame extends GameCard {
  /** The tray colour for this game's own page: its art's colours, used nowhere else. */
  tone: 'rose' | 'sunset';
  pitch: string;
  /** Who it is for, where the game's listing says so. */
  audience?: string;
  parts: { title: string; text: string }[];
  grownUps: { term: string; text: string }[];
  played: Played;
  /** The game's privacy policy on this site, from the feed. */
  privacy?: string;
  /** The Google Play button, once the game's store page is public. */
  play?: { href: string; label: string };
}

export const bopPlayed: Played = {
  clip: clip('squishy-bop'),
  poster: img('squishy-bop/play-poster.png'),
  label: 'Squishy Bop! being played: a piece is dragged from the tray onto the board, two rows of squishies fill and pop, and a sticker is won',
  caption: squishyBop.shots[0].caption,
  shots: squishyBop.shots.slice(1),
};

/** The site's words and art for a game on the shared page. Name, tagline and status are the feed's. */
type GameWords = Omit<SoonGame, 'id' | 'name' | 'tagline' | 'stage' | 'status' | 'play'>;

// Keyed by the game's id in the feed, in the order the site lists them.
const gameWords: Record<string, GameWords> = {
  'plush-hour': {
    forWhom: 'For teens and adults',
    tone: 'rose',
    icon: { src: img('plush-hour/icon.png'), alt: '' },
    feature: {
      src: img('plush-hour/feature.png'),
      alt: 'Plush Hour title art: three plush shopkeepers, a sheep in glasses between two friends, in a pink toy shop',
    },
    pitch:
      'Grandma Pom ran the plush shop on Buttonwood Lane for forty years. Then her stuffing wore out, she had it replaced, and every memory she had went with it. The shop is dusty, the bell only goes thunk, and it is yours to reopen.',
    audience: 'Written for teens and adults who like a slow, kind game with a real story in it.',
    parts: [
      {
        title: 'Merge cozy things',
        text: 'Tap a yarn basket, a cookie jar or a tea kettle and see what comes out. Drag two of a kind together and they become something better.',
      },
      {
        title: 'Serve the neighbors',
        text: 'Everyone on the lane wants something. Fill their orders, and once a day ring the bell for Plush Hour: five minutes of customers at the door.',
      },
      {
        title: 'Bring the shop back',
        text: 'Six rooms wait under the dust, from the Storefront up to the Music Loft. Restore them piece by piece and choose a look for each piece.',
      },
      {
        title: 'Find what Pom left behind',
        text: 'The Bell Remembers is a story in six chapters about a grandmother, the daughter who stayed away, and why Pom hums whenever the bell rings.',
      },
    ],
    grownUps: [
      { term: 'Ads', text: 'No ad ever interrupts you. Videos are always your choice, and each one gives you something back.' },
      { term: 'Purchases', text: 'Gem packs are there if you want them, never in the way if you do not.' },
      { term: 'Offline', text: 'The game plays without a connection.' },
    ],
    played: {
      clip: clip('plush-hour'),
      poster: img('plush-hour/play-poster.png'),
      label: 'Plush Hour being played at the start of the game: thread spools are dragged together to make a button, a yarn basket is tapped for more, and they merge into a yarn ball',
      caption: 'Drag two of a kind together',
      shots: [
        { src: img('plush-hour/shot-room_front.webp'), alt: 'The Storefront, partly restored, with three plush neighbors outside', caption: 'Bring the shop back room by room' },
        { src: img('plush-hour/shot-pick_look.webp'), alt: 'Choosing one of three looks for a yarn basket in the Workshop', caption: 'Choose a look for each piece' },
        { src: img('plush-hour/shot-room_alive.webp'), alt: 'The Tea Room, restored, with plush friends having tea', caption: 'Watch each room fill up' },
        { src: img('plush-hour/shot-story.webp'), alt: 'A story scene in the Music Loft. Pom, meeting Twinkle: "Never mind before. Here are three things. I’m Pom. You’re loud. And I like loud."', caption: 'Get to know Grandma Pom again, in six chapters' },
      ],
    },
  },
  'giggle-bomb': {
    tone: 'sunset',
    icon: { src: img('giggle-bomb/icon.png'), alt: '' },
    feature: {
      src: img('giggle-bomb/feature.png'),
      alt: 'Giggle Bomb title art: Sparky, a fuzzy round bomb with a smiling face, on pink clouds under a rainbow',
    },
    pitch:
      'A party game for 2 to {max_players} players on one phone. Sparky the bomb has a hidden fuse, and nobody knows how long it is. Beat a quick minigame, pass Sparky on, and whoever is holding him when he blows spins the dare wheel.',
    parts: [
      {
        title: 'Quick minigames',
        text: 'Pop the bubbles, run the maze, copy Simon, cut the right wire. Each one takes seconds. Brain games come in a kid version and a grown-up version, so a six-year-old and a grandpa can play the same round.',
      },
      {
        title: 'Dares the whole couch laughs at',
        text: 'Get splatted and the wheel picks your dare: silly acts, charades, draw it on the phone, hum that tune.',
      },
      {
        title: 'Showdowns',
        text: 'Every few turns two players go head to head: Tap War, Quick Draw, Thumb War, Staring Contest, Rock Paper Scissors. The loser takes the bomb.',
      },
    ],
    grownUps: [
      { term: 'Ads', text: 'Ads never play during a round. In the free game there can be a short ad break while someone is off doing their dare, and watching a video to double your gems is always your choice.' },
      { term: 'Purchases', text: 'The Giggle Pass is one payment, with no subscription, and it removes every ad for everyone who plays on that phone. Buying sits behind a grown-up check.' },
      { term: 'Accounts', text: 'No accounts and no sign-in. Names, recordings and progress are saved on your phone and are never sent to us.' },
      { term: 'Offline', text: 'One phone and no internet needed.' },
    ],
    played: {
      clip: clip('giggle-bomb'),
      poster: img('giggle-bomb/play-poster.png'),
      label: 'Giggle Bomb being played: a player pops every bubble without touching the bombs, gets a Perfect, and the next player’s game is picked',
      caption: 'Beat a quick minigame',
      shots: [
        { src: img('giggle-bomb/shot-whack.webp'), alt: 'A minigame: splat the goo monsters as they pop out of their holes', caption: 'Each one takes seconds' },
        { src: img('giggle-bomb/shot-dare.webp'), alt: 'The dare wheel, landed on a silly face dare for everyone but one player', caption: 'Get splatted and spin for a dare' },
        { src: img('giggle-bomb/shot-table.webp'), alt: 'Four players sitting round the table with their plush animals', caption: 'Up to five players on one phone' },
        { src: img('giggle-bomb/shot-win.webp'), alt: 'The winner’s screen: a crown and the words Giggle Champion', caption: 'Play for the crown' },
      ],
    },
  },
};

const withoutArt = feedGames.filter((g) => g.id !== squishyBop.id && !gameWords[g.id]).map((g) => g.id);
if (withoutArt.length) console.warn(`[feed] no art yet, so not listed: ${withoutArt.map((id) => `game ${id}`).join(', ')}`);

export const soonGames: SoonGame[] = Object.entries(gameWords).flatMap(([id, words]) => {
  const game = feedGames.find((g) => g.id === id);
  if (!game) return [];
  const { icon, feature, played, ...text } = words;
  checkNumbers(`Game "${id}"`, [text, played.label, played.caption, played.shots.map((s) => s.caption)], saidOfGame(game));
  const stage = gameStage(game);
  const filled = fill(`Game "${id}"`, words, game.facts);
  return [
    {
      id,
      name: smart(game.name),
      tagline: smart(game.tagline),
      stage,
      status: stageWords[stage],
      privacy: game.privacy ?? undefined,
      play: playButton(game),
      ...filled,
      grownUps: stage === 'early' ? [earlyAccessFact(smart(game.name)), ...filled.grownUps] : filled.grownUps,
      // Who it is for: the site's own words when it has them, else the game's ages from the feed.
      forWhom: words.forWhom ?? agesWords(game),
    },
  ];
});

export const allGames: GameCard[] = [
  {
    id: squishyBop.id,
    name: squishyBop.name,
    tagline: squishyBop.tagline,
    stage: squishyBop.stage,
    status: squishyBop.status,
    forWhom: squishyBop.forWhom,
    icon: squishyBop.icon,
    feature: squishyBop.feature,
  },
  ...soonGames,
];

// Site sections live beside the games at the root, so a game can never take one of these names.
const reserved = ['games', 'printables', 'books', 'grown-ups', 'play', 'go', '_astro'];
for (const game of allGames) {
  if (reserved.includes(game.id)) throw new Error(`Game id "${game.id}" is a reserved address`);
}

const list = (names: string[]) =>
  names.length < 3 ? names.join(' and ') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;
const named = (stage: GameStage) => allGames.filter((g) => g.stage === stage).map((g) => g.name);
const said = (names: string[], what: string) =>
  names.length ? `${list(names)} ${names.length > 1 ? 'are' : 'is'} ${what}` : '';

/** Where every game stands, in one sentence built from the feed: "Squishy Bop! is out now, and ...". */
export const gamesSummary = (() => {
  const parts = [
    said(named('out'), 'out now'),
    said(named('early'), 'in Early Access'),
    said(named('testing'), 'in testing'),
    said(named('soon'), 'coming soon'),
  ].filter(Boolean);
  return `${parts.length > 1 ? `${parts.slice(0, -1).join(', ')}, and ${parts.at(-1)}` : parts[0]}.`;
})();

/** The heading over the games after Squishy Bop!: what they have in common, else "More games". */
export const othersHeading = (() => {
  const stages = new Set(soonGames.map((g) => g.stage));
  if (stages.size !== 1) return 'More games';
  return { early: 'In Early Access', soon: 'Coming soon', testing: 'In testing', out: 'Out now' }[[...stages][0]];
})();

/** The Games door's short line on the home page. */
export const gamesDoorLine = (() => {
  const out = named('out');
  const more = soonGames.some((g) => g.stage === 'early') ? 'More in Early Access.' : soonGames.length ? 'More on the way.' : '';
  return out.length ? `${said(out, 'out now')}. ${more}`.trim() : gamesSummary;
})();

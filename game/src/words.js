// Word list: 480 common English words, 3-7 letters, written by hand from
// everyday vocabulary (no licensed list, no SCOWL, no Wordle list, no
// dictionary copy). A word is valid only if it is in this array. No brand
// names, no personal names, no abbreviations.
import { int, shuffle } from './rng.js';

// Letter weights: vowels 1, common consonants 2, rare consonants 3-4.
// One row per letter, in the same table the how-to panel prints.
export const LETTER_WEIGHT = {
  A: 1, E: 1, I: 1, O: 1, U: 1,
  T: 2, N: 2, S: 2, R: 2, L: 2, D: 2, C: 2, M: 2, P: 2, B: 2, F: 2, G: 2, H: 2,
  J: 3, K: 3, V: 3, W: 3, Y: 3,
  Q: 4, X: 4, Z: 4,
};

export const WORDS = [
// 3 letters (94)
'ACT', 'AGO', 'ALL', 'APE', 'ARE', 'ASK', 'BAD', 'BAT',
'BEE', 'BID', 'BOW', 'BUG', 'BUT', 'CAB', 'CAR', 'CUB',
'CUT', 'DEW', 'DIM', 'DRY', 'EAR', 'EGG', 'END', 'EYE',
'FED', 'FIB', 'FIR', 'FLY', 'FOX', 'GEM', 'GIN', 'GUN',
'HAD', 'HAY', 'HEY', 'HIP', 'HOG', 'HOW', 'HUM', 'ILL',
'DOG', 'JAR', 'JET', 'KID', 'LAB', 'LAP', 'LEG',
'LIP', 'LOT', 'MAN', 'MAY', 'MUG', 'NEW', 'NOR',
'NUT', 'OFF', 'ONE', 'OUR', 'OWN', 'PAN', 'PEA', 'PET',
'PIN', 'POD', 'PRY', 'PUT', 'RAN', 'RAW', 'RID', 'ROB',
'ROT', 'RUN', 'SAP', 'SEA', 'SEW', 'SIR', 'SKI',
'SOY', 'SUN', 'SUM', 'TAG', 'TEA', 'TIE', 'TOE',
'TOW', 'TUB', 'VAN', 'VEX', 'VIA', 'WAR', 'WAY', 'WET',
'WIT', 'YET',
// 4 letters (132)
'ZEST', 'JACK', 'QUAY', 'ZANY',
'ABLE', 'AGED', 'AIRY', 'ALSO', 'AREA', 'ARMY', 'AUTO', 'AWAY',
'BABY', 'BAKE', 'BAND', 'BARE', 'BASE', 'BATH', 'BEAM', 'BEAR',
'BEER', 'BELT', 'BENT', 'BETA', 'BILL', 'BIRD', 'BLOW',
'BLUR', 'BODY', 'BOLD', 'BOMB', 'BOOK', 'BOOT', 'BORN', 'BOTH',
'BUGS', 'BULK', 'BUNK', 'BURY', 'BUSY', 'CAFE', 'CAKE', 'CAMP',
'CAPE', 'CARE', 'CASE', 'CAST', 'CELL', 'CHEF', 'CHOP', 'CLAY',
'CLUB', 'COAL', 'CODE', 'COLD', 'COME', 'COOL', 'COPY', 'CORE',
'COST', 'CRAB', 'CRIB', 'CROW', 'CURB', 'CURL', 'DASH',
'DAWN', 'DEAD', 'DEAR', 'DEED', 'DEEP', 'DEMO', 'DENY', 'DIAL',
'DIED', 'DIRT', 'DIVE', 'DOES', 'DOLL', 'DONE', 'DOTE', 'DOWN',
'DRAW', 'DRIP', 'DRUM', 'DUDE', 'DULL', 'DUMP', 'DUST', 'EACH',
'EARN', 'EASE', 'EATS', 'EDGE', 'EELS', 'ELSE', 'ENDS', 'EVER',
'FACE', 'FADE', 'FAIR', 'FALL', 'FANG', 'FAST', 'FEAR', 'FEED',
'FEET', 'FELT', 'FEST', 'FILL', 'FIND', 'FIRE', 'FISH', 'FITS',
'FLAT', 'FLED', 'FLIP', 'FOAL', 'FOIL', 'FOND', 'FOOD', 'FOOT',
'FORE', 'FORM', 'FOUL', 'FRAG', 'FROG', 'FUEL', 'FUND', 'FURS',
'JAZZ', 'QUIZ',
// 5 letters (154)
'ZESTY', 'QUILT', 'ZEBRA', 'VIXEN',
'ABOUT', 'ABOVE', 'ACTOR', 'ACUTE', 'ADDED', 'ADDON', 'ADEPT', 'HOUSE',
'ADOPT', 'ADORE', 'ADORN', 'ADULT', 'AGAIN', 'AGENT', 'AGILE', 'AHEAD',
'ALARM', 'ALBUM', 'ALERT', 'ALIBI', 'ALIEN', 'ALIGN', 'ALIKE', 'ALLEY',
'ALLOW', 'ALLOY', 'ALONG', 'ALOUD', 'ALPHA', 'ALTAR', 'AMAZE', 'AMBER',
'AMEND', 'AMONG', 'ANGEL', 'ANGER', 'ANGLE', 'ANKLE', 'ANNOY', 'APART',
'APPLE', 'APRON', 'ARENA', 'ARGUE', 'ARISE', 'AROSE', 'ARRAY', 'ARROW',
'ASHES', 'ASIDE', 'ASSET', 'ATLAS', 'ATTIC', 'AUDIO', 'AUDIT', 'AVOID',
'AWARD', 'AWARE', 'AWFUL', 'BADGE', 'BAKER', 'BALES', 'BALLS', 'BANJO',
'BARGE', 'BARKS', 'BARNS', 'BASIC', 'BASIN', 'BASIS', 'BATCH', 'BEACH',
'BEADS', 'BEAMS', 'BEARD', 'BEARS', 'BEAST', 'BEATS', 'BEEFS', 'BEERS',
'BEGAN', 'BEGIN', 'BELLS', 'BELLY', 'BELOW', 'BENCH', 'BENDS', 'BERRY',
'BEVEL', 'BILLS', 'BINGE', 'BIRCH', 'BIRDS', 'BISON', 'BITES', 'BLACK',
'BLAME', 'BLANK', 'BLAST', 'BLAZE', 'BLEED', 'BLEND', 'BLESS', 'BLIND',
'BLISS', 'BLOCK', 'BLOOD', 'BLOOM', 'BLUES', 'BLUFF', 'BLUNT', 'BOAST',
'BOATS', 'BOILS', 'BOLTS', 'BONES', 'BONUS', 'BOOKS', 'BOOMS', 'BOOTH',
'BOOTS', 'BOUND', 'BOXES', 'BRACE', 'BRAID', 'BRAIN', 'BRASS', 'BRAVE',
'BREAD', 'BREAK', 'BRIDE', 'BRIEF', 'BRING', 'BRISK', 'BROAD', 'BROKE',
'BROOK', 'BROTH', 'BROWN', 'BRUSH', 'BUILD', 'BUNCH', 'BURST', 'CRANE',
'EAGER', 'LIGHT', 'MUSIC', 'PLANT', 'SCALE', 'WATER',
// 6 letters (70)
'ABROAD', 'ABSENT', 'ABSORB', 'ACCENT', 'ACCEPT', 'ACCORD', 'ACROSS', 'ACTION',
'ACTIVE', 'ADJUST', 'ADMIRE', 'ADVICE', 'ADVISE', 'AERIAL', 'AFFECT', 'AFRAID',
'AGENCY', 'AGENDA', 'AMOUNT', 'ANCHOR', 'ANIMAL', 'ANSWER', 'ANYONE', 'APPEAL',
'APPEAR', 'AROUND', 'ARTIST', 'ASPECT', 'ASSERT', 'ASSESS', 'ASSIGN', 'ASSUME',
'ASSURE', 'ATOMIC', 'ATTACH', 'ATTEND', 'ATTIRE', 'AUTHOR', 'AUTUMN', 'AVENUE',
'BEAVER', 'BECAME', 'BECKON', 'BEFORE', 'BEHAVE', 'BEHIND', 'BELIEF', 'BESIDE',
'BETTER', 'BIGGER', 'BITTER', 'BRIDGE', 'BODIES', 'BORING', 'BORROW', 'BOSSES',
'BOTTLE', 'BOUGHT', 'BOUNCE', 'BRANCH', 'BREATH', 'BREEZE', 'BRIGHT', 'BRONZE',
'BUBBLE', 'BUCKET', 'BUFFER', 'BUNDLE', 'BURDEN', 'BUTTER',
// 7 letters (30)
'ABANDON', 'ABILITY', 'ACADEMY', 'ACCOUNT', 'ACHIEVE', 'ACQUIRE', 'ADDRESS', 'ADVISOR',
'AGAINST', 'AIRPORT', 'ALREADY', 'ANCIENT', 'ANTENNA', 'ANXIETY', 'APOLOGY', 'APPOINT',
'APPROVE', 'ARCHIVE', 'ARTICLE', 'ATTEMPT', 'AVERAGE', 'BALANCE', 'CAPTAIN', 'CARRIER',
'CHARTER', 'CLIMATE', 'CLUSTER', 'CONTROL', 'COURAGE', 'DESKTOP',
];

export const WORD_SET = new Set(WORDS);

// Words of exactly 5 letters, the deal targets: a rack is one target word
// shuffled plus two filler letters, so every rack can form at least one word.
export const FIVE_LETTER_WORDS = WORDS.filter((w) => w.length === 5);

export function isWord(text) {
  return WORD_SET.has(text);
}

export function wordWeight(word) {
  let sum = 0;
  for (let i = 0; i < word.length; i += 1) sum += LETTER_WEIGHT[word[i]] || 2;
  return sum;
}

// Deal one rack of 7 tiles from a seeded rng: pick a 5-letter target word,
// shuffle its letters, add 2 filler letters. The rack always has an answer.
export function dealRack(rng) {
  const target = FIVE_LETTER_WORDS[int(rng, FIVE_LETTER_WORDS.length)];
  const letters = target.split("");
  const fillers = 'AEIOUTNSRLDCMPBFGHJKVWYQXZ';
  for (let i = 0; i < 2; i += 1) {
    letters.push(fillers[int(rng, fillers.length)]);
  }
  const shuffled = shuffle(rng, letters);
  return {
    tiles: shuffled.map((letter) => ({ letter, used: false })),
    target,
  };
}

// Can `word` be spelled from the unused tiles of `rack`?
export function canForm(word, rack) {
  const counts = {};
  for (const tile of rack) {
    if (!tile.used) counts[tile.letter] = (counts[tile.letter] || 0) + 1;
  }
  for (const ch of word) {
    if (!counts[ch]) return false;
    counts[ch] -= 1;
  }
  return true;
}

// Every word in the list that the unused tiles can spell, longest first.
export function findWords(rack) {
  const out = [];
  for (const w of WORDS) {
    if (w.length >= 3 && canForm(w, rack)) out.push(w);
  }
  out.sort((a, b) => b.length - a.length || b.localeCompare(a));
  return out;
}

/**
 * Voice commands: turns a transcript ("bees kilo dus reps", "flat press 22.5 into 8", "undo")
 * into a structured command. Pure and unit-tested; no speech or UI here.
 *
 * Understands English, Hindi and Hinglish number words (including saade/dhai/dedh/sava/paune),
 * Devanagari numbers and digits, and matches exercise names only against the workout on screen,
 * so a small vocabulary keeps mis-matches rare.
 */

export interface VoiceExercise {
  id: string;
  name: string;
}

export type DailyField = 'steps' | 'weight' | 'cal' | 'protein';

export type Command =
  | {
      kind: 'set';
      exerciseId: string | null;
      w: number | null;
      r: number | null;
      bare?: number;
      /** Words that look like an exercise name nobody recognised ("cable kickback"). */
      unnamed?: string;
    }
  | { kind: 'same'; exerciseId: string | null }
  | { kind: 'edit'; w: number | null; r: number | null }
  | { kind: 'undo' }
  | { kind: 'next' }
  | { kind: 'prev' }
  | { kind: 'finish' }
  | { kind: 'ask'; what: AskWhat; exerciseId: string | null }
  | { kind: 'daily'; field: DailyField; value: number }
  | { kind: 'unknown' };

/**
 * last: sets from the previous session · reps: the rep range used last time · pr: best set ever ·
 * progress: first vs latest session, spoken · chart: open the progress chart for the lift · left: sets left today
 */
export type AskWhat = 'last' | 'reps' | 'pr' | 'progress' | 'chart' | 'left';

const PR_WORDS = /\s(pr|p r|prs|personal record|personal best|record|max|maximum|heaviest|best set|best lift|sabse zyada|sabse jyada|sabse bhari|sabse heavy)\s/;
const CHART_WORDS = /\s(chart|charts|graph|graphs)\s/;
const wantsChart = (text: string) =>
  has(text, CHART_WORDS) || (has(text, /\s(progress)\s/) && has(text, /\s(show|open|dikhao|dikha|kholo|khol|display|see)\s/));
const REP_WORDS = /\s(rep range|reps range|range|how many reps|kitne reps|kitni reps|kitne rep|reps kitne|reps kiye|reps)\s/;

/* ---- Numbers ---- */

const ONES: Record<string, number> = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19,
};
const TENS: Record<string, number> = { twenty: 20, thirty: 30, forty: 40, fourty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };

/** Hindi number words as people say and speech engines spell them (Roman and Devanagari). */
const HINDI: Record<string, number> = {
  ek: 1, do: 2, teen: 3, tin: 3, char: 4, chaar: 4, paanch: 5, panch: 5, chhe: 6, chhah: 6, che: 6, chah: 6, saat: 7, sat: 7,
  aath: 8, ath: 8, nau: 9, das: 10, dus: 10, gyarah: 11, gyaarah: 11, barah: 12, baarah: 12, terah: 13, chaudah: 14, choudah: 14,
  pandrah: 15, pandra: 15, solah: 16, satrah: 17, satra: 17, atharah: 18, athara: 18, unnis: 19, unnees: 19,
  bees: 20, bis: 20, ikkis: 21, ikkees: 21, bais: 22, baais: 22, teis: 23, chaubis: 24, chaubees: 24, pachis: 25,
  pachchis: 25, pachees: 25, pachchees: 25, chhabbis: 26, chabbis: 26, sattais: 27, sattaees: 27, atthais: 28, athais: 28,
  untis: 29, unatees: 29, tees: 30, tis: 30, battis: 32, battees: 32, paintis: 35, paintees: 35, chalis: 40, chaalis: 40,
  chalees: 40, chaalees: 40, paintalis: 45, paintaalis: 45, pachas: 50, pachaas: 50, pachpan: 55, saath: 60, sath: 60,
  painsath: 65, sattar: 70, pachattar: 75, assi: 80, nabbe: 90, sau: 100,
  एक: 1, दो: 2, तीन: 3, चार: 4, पांच: 5, पाँच: 5, छह: 6, छः: 6, सात: 7, आठ: 8, नौ: 9, दस: 10, ग्यारह: 11, बारह: 12,
  तेरह: 13, चौदह: 14, पंद्रह: 15, सोलह: 16, सत्रह: 17, अठारह: 18, उन्नीस: 19, बीस: 20, इक्कीस: 21, बाईस: 22, तेईस: 23,
  चौबीस: 24, पच्चीस: 25, छब्बीस: 26, सत्ताईस: 27, अट्ठाईस: 28, उनतीस: 29, तीस: 30, बत्तीस: 32, पैंतीस: 35, चालीस: 40,
  पैंतालीस: 45, पचास: 50, पचपन: 55, साठ: 60, सत्तर: 70, अस्सी: 80, नब्बे: 90, सौ: 100,
};
const PLUS_HALF = new Set(['saade', 'sade', 'saadhe', 'sadhe', 'साढ़े', 'साढे']);
const PLUS_QUARTER = new Set(['sava', 'sawa', 'सवा']);
const MINUS_QUARTER = new Set(['paune', 'pone', 'पौने']);
const FIXED: Record<string, number> = { dhai: 2.5, dhaai: 2.5, ढाई: 2.5, dedh: 1.5, derh: 1.5, डेढ़: 1.5, डेढ: 1.5 };
const THOUSAND = new Set(['thousand', 'hazaar', 'hazar', 'हज़ार', 'हजार']);
const DEVANAGARI_DIGITS = '०१२३४५६७८९';

type Tok = string | number;

/** Read one number phrase starting at tokens[i]; returns the value and how many tokens it used. */
function readNumber(t: string[], i: number): { value: number; used: number } | null {
  const w = t[i];
  if (w === undefined) return null;
  if (/^\d+(\.\d+)?$/.test(w)) return withFraction(t, i + 1, Number(w), 1);
  if (w in FIXED) return { value: FIXED[w] as number, used: 1 };
  if (PLUS_HALF.has(w) || PLUS_QUARTER.has(w) || MINUS_QUARTER.has(w)) {
    const n = readNumber(t, i + 1);
    if (!n) return null;
    const delta = PLUS_HALF.has(w) ? 0.5 : PLUS_QUARTER.has(w) ? 0.25 : -0.25;
    return { value: n.value + delta, used: n.used + 1 };
  }
  if (w in HINDI) {
    const v = HINDI[w] as number;
    if (THOUSAND.has(t[i + 1] ?? '')) {
      const rest = readNumber(t, i + 2);
      return { value: v * 1000 + (rest && rest.value < 1000 ? rest.value : 0), used: 2 + (rest && rest.value < 1000 ? rest.used : 0) };
    }
    return { value: v, used: 1 };
  }
  // English words: "twenty two", "one hundred", "eight thousand five hundred", "twenty two point five", "... and a half".
  let value = 0;
  let cur = 0;
  let used = 0;
  let any = false;
  for (let j = i; j < t.length; j++) {
    const x = t[j] as string;
    if (x in ONES) cur += ONES[x] as number;
    else if (x in TENS) cur += TENS[x] as number;
    else if (x === 'hundred' && any) cur *= 100;
    else if (THOUSAND.has(x) && any) {
      value += cur * 1000;
      cur = 0;
    } else if (x === 'and' && any && t[j + 1] !== 'a' && t[j + 1] !== 'half' && (t[j + 1] ?? '') in ONES) continue;
    else break;
    any = true;
    used = j - i + 1;
  }
  if (!any) return null;
  return withFraction(t, i + used, value + cur, used);
}

/** "point five", ".5", "and a half", "half" after a number. */
function withFraction(t: string[], j: number, value: number, used: number): { value: number; used: number } {
  if (t[j] === 'point') {
    const d = t[j + 1];
    const digit = d === undefined ? undefined : /^\d+$/.test(d) ? d : d in ONES ? String(ONES[d]) : undefined;
    if (digit !== undefined) return { value: Number(`${Math.trunc(value)}.${digit}`), used: used + 2 };
  }
  if (t[j] === 'and' && t[j + 1] === 'a' && t[j + 2] === 'half') return { value: value + 0.5, used: used + 3 };
  if (t[j] === 'and' && t[j + 1] === 'half') return { value: value + 0.5, used: used + 2 };
  if (t[j] === 'half') return { value: value + 0.5, used: used + 1 };
  return { value, used };
}

export function normalize(text: string): string {
  let s = text.toLowerCase();
  s = s.replace(/[०-९]/g, (c) => String(DEVANAGARI_DIGITS.indexOf(c)));
  s = s.replace(/(\d),(\d{3})\b/g, '$1$2'); // 8,500 → 8500
  s = s.replace(/(\d)\s*[x×*]\s*(\d)/g, '$1 x $2'); // 20x10
  s = s.replace(/(\d)([a-zऀ-ॿ])/g, '$1 $2').replace(/([a-zऀ-ॿ])(\d)/g, '$1 $2'); // 20kg → 20 kg
  s = s.replace(/[^\p{L}\p{M}\d.\s?]/gu, ' ');
  s = s.replace(/(^|\s)\.(\s|$)/g, ' ');
  return s.replace(/\s+/g, ' ').trim();
}

/** Tokens with number phrases collapsed into numbers. */
export function numberize(text: string): Tok[] {
  const t = text.split(' ').filter(Boolean);
  const out: Tok[] = [];
  for (let i = 0; i < t.length; ) {
    const n = readNumber(t, i);
    if (n) {
      out.push(n.value);
      i += n.used;
    } else {
      out.push(t[i] as string);
      i++;
    }
  }
  return out;
}

/* ---- Exercises ---- */

/** "Pushdown" as speech engines often hear it, especially with an Indian accent. */
const PUSHDOWN = ['pushdown', 'push down', 'pushdowns', 'push downs', 'pushed down', 'push dawn', 'push town', 'quote down', 'coat down', 'boat down', 'posh down', 'bush down', 'push don'];

const SYNONYMS: Record<string, string[]> = {
  'flat-db-press': ['flat bench', 'bench press', 'flat press', 'flat dumbbell press', 'dumbbell press'],
  'incline-db-press': ['incline press', 'incline bench', 'incline dumbbell press'],
  'cable-fly': ['pec deck', 'peck deck', 'pec fly', 'chest fly', 'fly', 'flies', 'flys'],
  'seated-db-shoulder-press': ['shoulder press', 'overhead press', 'military press'],
  'lateral-raise': ['lateral', 'laterals', 'side raise', 'side lateral'],
  'rear-delt-fly': ['rear delt', 'reverse fly', 'rear fly'],
  'lat-pulldown': ['lat pull', 'lat pulldown', 'lat pull down', 'pulldown', 'pull down'],
  'seated-cable-row': ['cable row', 'seated row', 'low row'],
  'one-arm-db-row': ['one arm row', 'single arm row', 'dumbbell row'],
  'face-pull': ['face pull', 'face pulls'],
  'db-curl': ['bicep curl', 'biceps curl', 'dumbbell curl', 'curl', 'curls'],
  'hammer-curl': ['hammer', 'hammers', 'hammer curls'],
  'reverse-curl': ['reverse curl', 'reverse curls'],
  'wrist-curl': ['wrist curl', 'wrist curls'],
  'squat-or-leg-press': ['squat', 'squats'],
  'romanian-deadlift': ['rdl', 'romanian', 'deadlift', 'dead lift'],
  'walking-lunge': ['lunge', 'lunges'],
  'leg-curl': ['leg curl', 'hamstring curl'],
  'standing-calf-raise': ['calf raise', 'calf raises', 'calves', 'calf'],
  'rope-pushdown': ['rope pushdown', 'rope push down', 'rope', ...PUSHDOWN],
  'overhead-db-extension': ['overhead extension', 'tricep extension', 'triceps extension', 'overhead'],
  'machine-or-flat-press': ['machine press', 'chest press'],
  'cable-crossover': ['crossover', 'cross over', 'crossovers'],
  'arnold-press': ['arnold'],
  'farmers-carry': ['farmer', 'farmers', 'farmers walk', 'carry'],
  'assisted-pullup': ['pull up', 'pullup', 'pull ups', 'pullups', 'wide pulldown'],
  'barbell-row': ['barbell row', 't bar row', 'tbar row', 't bar'],
  'close-grip-pulldown': ['close grip', 'close grip pulldown'],
  'straight-arm-pulldown': ['straight arm', 'straight arm pulldown'],
  'incline-db-curl': ['incline curl', 'incline curls'],
  'cable-curl': ['cable curl', 'cable curls'],
  'reverse-wrist-curl': ['reverse wrist', 'reverse wrist curl'],
  'dead-hang': ['dead hang', 'hang'],
  'leg-press': ['leg press'],
  'bulgarian-split-squat': ['bulgarian', 'split squat', 'split squats'],
  'hip-thrust': ['hip thrust', 'back extension'],
  'leg-extension': ['leg extension', 'leg extensions'],
  'seated-calf-raise': ['seated calf', 'seated calf raise'],
  'skull-crusher': ['skull crusher', 'skull crushers', 'skull'],
  'triceps-pushdown': ['tricep pushdown', 'triceps pushdown', ...PUSHDOWN],
  'hanging-leg-raise': ['leg raise', 'leg raises', 'hanging leg raise'],
  'cable-crunch': ['crunch', 'crunches', 'cable crunch'],
  plank: ['plank', 'planks'],
};

function aliasesOf(e: VoiceExercise): string[] {
  const base = normalize(e.name.replace(/\(.*?\)/g, ' '));
  const parts = [base, ...base.split(/ \/ |\/| or /).map((x) => x.trim())];
  const out = new Set<string>();
  for (const p of [...parts, ...(SYNONYMS[e.id] ?? [])]) {
    const a = normalize(p);
    if (a.length < 3) continue;
    out.add(a);
    if (/\bdb\b/.test(a)) {
      out.add(a.replace(/\bdb\b/g, 'dumbbell'));
      out.add(a.replace(/\bdb\b/g, 'dumbell'));
    }
  }
  return [...out];
}

const GENERIC = new Set(['leg', 'legs', 'arm', 'arms', 'one', 'single', 'wide', 'close', 'press', 'raise', 'curl', 'curls', 'row', 'db', 'or', 'and', 'with', 'the', 'each', 'side', 'cable', 'seated', 'machine', 'dumbbell']);

/** Rough word stem so "angle"/"angled", "crusher"/"crushers", "lunge"/"lunges" compare equal. */
export function stem(w: string): string {
  if (w.length < 4 || /\d/.test(w)) return w;
  let x = w;
  if (x.endsWith('es') && !x.endsWith('sses')) x = x.slice(0, -2);
  else if (x.endsWith('ed')) x = x.slice(0, -2);
  else if (x.endsWith('s') && !x.endsWith('ss')) x = x.slice(0, -1);
  if (x.length > 3 && x.endsWith('e')) x = x.slice(0, -1);
  return x;
}

/** Where the words of `alias` appear in `words` (both stemmed), as [start, end), or null. */
function findWords(words: string[], alias: string[]): [number, number] | null {
  for (let i = 0; i + alias.length <= words.length; i++) {
    if (alias.every((a, k) => words[i + k] === a)) return [i, i + alias.length];
  }
  return null;
}

/** Find the exercise named in the text (longest alias wins, else a word unique to one exercise). */
export function matchExercise(text: string, exercises: VoiceExercise[], allowWord = true): { id: string; rest: string; alias: string } | null {
  const raw = text.split(' ').filter(Boolean);
  const words = raw.map(stem);
  const without = (from: number, to: number) => [...raw.slice(0, from), ...raw.slice(to)].join(' ');
  let best: { id: string; alias: string; at: [number, number] } | null = null;
  for (const e of exercises) {
    for (const a of aliasesOf(e)) {
      const aw = a.split(' ').map(stem);
      const at = findWords(words, aw);
      if (at && (!best || a.length > best.alias.length)) best = { id: e.id, alias: a, at };
    }
  }
  if (best) return { id: best.id, alias: best.alias, rest: without(best.at[0], best.at[1]) };
  if (!allowWord) return null;
  // A word that only one of today's exercises has ("incline", "lateral", "hammer").
  const unique = new Map<string, Set<string>>();
  for (const e of exercises) {
    for (const w of normalize(e.name.replace(/\(.*?\)/g, ' ')).split(/[\s/]+/)) {
      if (w.length < 3 || GENERIC.has(w)) continue;
      const k = stem(w);
      if (!unique.has(k)) unique.set(k, new Set());
      unique.get(k)?.add(e.id);
    }
  }
  for (let i = 0; i < words.length; i++) {
    const ids = unique.get(words[i] as string);
    if (ids && ids.size === 1) return { id: [...ids][0] as string, alias: raw[i] as string, rest: without(i, i + 1) };
  }
  return null;
}

/**
 * A library exercise was named, but today's workout has one whose name contains that name
 * ("leg press" while today lists "Angled leg press"): that's almost certainly the one meant.
 */
function preferToday(hit: { id: string; rest: string; alias: string }, exercises: VoiceExercise[]): { id: string; rest: string; alias: string } {
  if (exercises.some((e) => e.id === hit.id)) return hit;
  const aw = hit.alias.split(' ').map(stem);
  const holders = exercises.filter((e) => aliasesOf(e).some((a) => findWords(a.split(' ').map(stem), aw)));
  return holders.length === 1 ? { ...hit, id: (holders[0] as VoiceExercise).id } : hit;
}

/* ---- Commands ---- */

const KG = new Set(['kg', 'kgs', 'kilo', 'kilos', 'kilogram', 'kilograms', 'kila', 'किलो', 'केजी']);
const REPS = new Set(['reps', 'rep', 'repetitions', 'repetition', 'times', 'baar', 'बार', 'रेप्स', 'रेप', 'sec', 'secs', 'second', 'seconds', 'सेकंड']);
const SEPARATOR = new Set(['x', 'into', 'by', 'for', 'cross', 'guna']);
const WEIGHT_WORD = new Set(['weight', 'wajan', 'vajan', 'वजन', 'वज़न']);
const REP_WORD = new Set(['reps', 'rep', 'repetitions']);

const has = (text: string, re: RegExp) => re.test(` ${text} `);

/** Weight and reps from tokens like [20, 'kg', 10, 'reps'], [20, 'x', 10], ['weight', 20, 'reps', 10], [20, 10]. */
function setNumbers(tokens: Tok[]): { w: number | null; r: number | null; bare: number[] } {
  let w: number | null = null;
  let r: number | null = null;
  const used = new Set<number>();
  tokens.forEach((t, i) => {
    if (typeof t !== 'number') return;
    const next = tokens[i + 1];
    const prev = tokens[i - 1];
    if (typeof prev === 'string' && WEIGHT_WORD.has(prev) && w === null) {
      w = t;
      used.add(i);
    } else if (typeof next === 'string' && KG.has(next)) {
      w = t;
      used.add(i);
    } else if (typeof prev === 'string' && REP_WORD.has(prev) && r === null) {
      r = t;
      used.add(i);
    } else if (typeof next === 'string' && REPS.has(next)) {
      r = t;
      used.add(i);
    } else if (typeof next === 'string' && SEPARATOR.has(next) && typeof tokens[i + 2] === 'number') {
      w = t;
      r = tokens[i + 2] as number;
      used.add(i);
      used.add(i + 2);
    }
  });
  const bare = tokens.flatMap((t, i) => (typeof t === 'number' && !used.has(i) ? [t] : []));
  if (w === null && r === null && bare.length >= 2) return { w: bare[0] as number, r: bare[1] as number, bare: [] };
  if (w !== null && r === null && bare.length >= 1) return { w, r: bare[0] as number, bare: bare.slice(1) };
  if (r !== null && w === null && bare.length >= 1) return { w: bare[0] as number, r, bare: bare.slice(1) };
  return { w, r, bare };
}

/** Words that are never part of an exercise name. */
const FILLER = new Set([
  'set', 'sets', 'and', 'the', 'for', 'on', 'at', 'with', 'did', 'do', 'my', 'of', 'an', 'log', 'add', 'please', 'plus', 'now', 'then',
  'it', 'is', 'this', 'that', 'just', 'done', 'okay', 'ok', 'um', 'uh', 'hmm', 'so', 'also', 'more', 'another', 'one', 'first', 'second',
  'third', 'last', 'next', 'weight', 'karo', 'kar', 'kiya', 'kiye', 'liya', 'hai', 'ho', 'gaya', 'ka', 'ki', 'ke', 'me', 'mein', 'pe',
  'par', 'aur', 'abhi', 'mere', 'mera', 'lagaya', 'maara', 'mara', 'wala', 'wali', 'vala', 'pehla', 'dusra', 'teesra', 'aaj',
  'और', 'का', 'की', 'के', 'में', 'पे', 'है', 'सेट',
]);

/** Leftover words that might be an exercise name ("cable kickback"), or undefined. */
function leftoverName(tokens: Tok[]): string | undefined {
  const words = tokens.filter(
    (t): t is string => typeof t === 'string' && !KG.has(t) && !REPS.has(t) && !SEPARATOR.has(t) && !WEIGHT_WORD.has(t) && !FILLER.has(t) && /\p{L}{2,}/u.test(t),
  );
  return words.some((w) => w.length >= 4) ? words.join(' ') : undefined;
}

/**
 * `exercises` is the workout on screen (matched first); `library` is every known exercise, so naming one
 * that isn't in today's plan logs it there instead of into whatever is on screen.
 */
export function parseCommand(transcript: string, exercises: VoiceExercise[], library: VoiceExercise[] = []): Command {
  const text = normalize(transcript);
  if (!text) return { kind: 'unknown' };
  // Full names first (today's workout, then the whole library); a lone distinctive word only as a last resort.
  const fromLibrary = (allowWord: boolean) => {
    const hit = library.length ? matchExercise(text, library, allowWord) : null;
    return hit ? preferToday(hit, exercises) : null;
  };
  const ex = matchExercise(text, exercises, false) ?? fromLibrary(false) ?? matchExercise(text, exercises) ?? fromLibrary(true);
  const rest = ex ? ex.rest : text;
  const tokens = numberize(rest);
  const numbers = tokens.filter((t): t is number => typeof t === 'number');
  const exerciseId = ex?.id ?? null;

  if (has(text, /\s(undo|galat|galti|wrong|cancel|hatao|hata do|mita do|delete last|remove last|delete that|remove that)\s/)) return { kind: 'undo' };
  if (has(text, /\s(finish|finished|khatam|end workout|workout done|workout complete|ho gaya workout|done for today)\s/)) return { kind: 'finish' };

  const question = /\?/.test(transcript) || has(text, /\s(what|whats|which|how|kya|kitna|kitne|kitni|how much|how many|show|open|tell|batao|bata|dikhao|dikha|kholo)\s/);
  if (question) {
    if (has(text, /\s(left|remaining|baaki|baki|bache|bacha)\s/)) return { kind: 'ask', what: 'left', exerciseId };
    if (wantsChart(text)) return { kind: 'ask', what: 'chart', exerciseId };
    if (has(text, PR_WORDS) || has(text, /\s(best)\s/)) return { kind: 'ask', what: 'pr', exerciseId };
    if (has(text, REP_WORDS)) return { kind: 'ask', what: 'reps', exerciseId };
    if (has(text, /\s(progress|improve|improved|improvement|badha|badhaa|trend|going)\s/)) return { kind: 'ask', what: 'progress', exerciseId };
    if (has(text, /\s(last|pichli|pichla|previous|pehle|before|weight|lift|lifted|kiya|uthaya)\s/)) return { kind: 'ask', what: 'last', exerciseId };
  }
  // Short questions people say without a question word: "bench press PR", "progress chart", "rep range".
  if (numbers.length === 0) {
    if (wantsChart(text)) return { kind: 'ask', what: 'chart', exerciseId };
    if (has(text, PR_WORDS)) return { kind: 'ask', what: 'pr', exerciseId };
    if (has(text, /\s(rep range|reps range|last reps)\s/)) return { kind: 'ask', what: 'reps', exerciseId };
    if (has(text, /\s(progress)\s/)) return { kind: 'ask', what: 'progress', exerciseId };
  }

  if (numbers.length > 0) {
    const first = numbers[0] as number;
    if (has(text, /\s(steps|step|kadam)\s/)) return { kind: 'daily', field: 'steps', value: first };
    if (has(text, /\s(calories|calorie|kcal|cal|कैलोरी)\s/)) return { kind: 'daily', field: 'cal', value: first };
    if (has(text, /\s(protein|प्रोटीन)\s/)) return { kind: 'daily', field: 'protein', value: first };
    if (has(text, /\s(body weight|bodyweight|my weight|mera weight|mera wajan|aaj ka weight|aaj ka wajan|wajan|vajan|weighed|weigh in|वजन)\s/) && !has(text, /\s(reps|rep|baar)\s/) && !ex) {
      return { kind: 'daily', field: 'weight', value: first };
    }
    const { w, r, bare } = setNumbers(tokens);
    if (has(text, /\s(change|make it|edit|badlo|badal|correct|actually|nahi)\s/) || has(text, /\s(last set|pichla set|previous set)\s/)) {
      return { kind: 'edit', w, r: r ?? (w === null ? (bare[0] ?? null) : null) };
    }
    const unnamed = exerciseId ? undefined : leftoverName(tokens);
    const extra = unnamed ? { unnamed } : {};
    if (w !== null || r !== null) return { kind: 'set', exerciseId, w, r, ...extra };
    return { kind: 'set', exerciseId, w: null, r: null, bare: first, ...extra };
  }

  if (has(text, /\s(same|again|wahi|vahi|phir se|repeat|dobara|same as last)\s/)) return { kind: 'same', exerciseId };
  if (has(text, /\s(previous exercise|pichla exercise|go back)\s/)) return { kind: 'prev' };
  if (has(text, /\s(next|agla|agli|aage|skip exercise)\s/)) return { kind: 'next' };
  if (ex) return { kind: 'ask', what: 'last', exerciseId };
  return { kind: 'unknown' };
}

/**
 * Minutes and km in a cardio phrase: "30 minutes 5 km", "aadha ghanta", "5 kilometre 28 min", "25".
 * A number next to km/kilometre is distance; next to min/minute/ghanta (hour) is time; a lone number is minutes.
 */
export function cardioNumbers(transcript: string): { min: number | null; km: number | null } {
  const text = normalize(transcript).replace(/\b(aadha|adha|half an?) (ghanta|hour)\b/g, '30 minutes').replace(/\bek ghanta\b|\ban hour\b/g, '60 minutes');
  const toks = numberize(text);
  let min: number | null = null;
  let km: number | null = null;
  const loose: number[] = [];
  toks.forEach((t, i) => {
    if (typeof t !== 'number') return;
    const next = String(toks[i + 1] ?? '');
    if (/^(km|kms|kilometer|kilometers|kilometre|kilometres|k)$/.test(next)) km = t;
    else if (/^(min|mins|minute|minutes|minat|minute s)$/.test(next)) min = t;
    else if (/^(hour|hours|ghanta|ghante|hr|hrs)$/.test(next)) min = t * 60;
    else loose.push(t);
  });
  if (min === null && loose.length) min = loose.shift() ?? null;
  if (km === null && loose.length) km = loose.shift() ?? null;
  return { min, km };
}

/**
 * Speech engines return several guesses. Use the first that makes sense, preferring a complete
 * set (weight and reps) over a partial one, so "B's kilo" vs "bees kilo" doesn't matter.
 */
export function bestCommand(alternatives: string[], exercises: VoiceExercise[], library: VoiceExercise[] = []): { command: Command; heard: string } {
  let fallback: { command: Command; heard: string } | null = null;
  for (const heard of alternatives) {
    const command = parseCommand(heard, exercises, library);
    if (command.kind === 'unknown') continue;
    if (command.kind === 'set' && (command.w === null || command.r === null)) {
      fallback ??= { command, heard };
      continue;
    }
    return { command, heard };
  }
  return fallback ?? { command: { kind: 'unknown' }, heard: alternatives[0] ?? '' };
}

/** A number that doesn't fit this exercise's history and should be confirmed before saving. */
export function suspicious(w: number | null, r: number | null, lastWeight: number | null): string | null {
  if (r !== null && (r <= 0 || r > 50)) return `${r} reps`;
  if (w !== null && (w > 300 || w < 0)) return `${w} kg`;
  if (w !== null && lastWeight !== null && lastWeight > 0 && (w > lastWeight * 1.5 || w < lastWeight * 0.5)) return `${w} kg`;
  return null;
}

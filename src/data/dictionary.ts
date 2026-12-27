import { PersonalWord } from '../types/heliboard';

// Compact offline core dictionary for instant predictive suggestions and autocorrect
const BASE_WORDS: string[] = [
  'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'I', 'it', 'for', 'not', 'on', 'with',
  'he', 'as', 'you', 'do', 'at', 'this', 'but', 'his', 'by', 'from', 'they', 'we', 'say', 'her',
  'she', 'or', 'an', 'will', 'my', 'one', 'all', 'would', 'there', 'their', 'what', 'so', 'up',
  'out', 'if', 'about', 'who', 'get', 'which', 'go', 'me', 'when', 'make', 'can', 'like', 'time',
  'no', 'just', 'him', 'know', 'take', 'people', 'into', 'year', 'your', 'good', 'some', 'could',
  'them', 'see', 'other', 'than', 'then', 'now', 'look', 'only', 'come', 'its', 'over', 'think',
  'also', 'back', 'after', 'use', 'two', 'how', 'our', 'work', 'first', 'well', 'way', 'even',
  'new', 'want', 'because', 'any', 'these', 'give', 'day', 'most', 'us', 'hello', 'hey', 'hi',
  'thanks', 'thank', 'please', 'sorry', 'great', 'awesome', 'perfect', 'sounds', 'good', 'morning',
  'afternoon', 'evening', 'night', 'today', 'tomorrow', 'yesterday', 'week', 'month', 'really',
  'very', 'always', 'never', 'maybe', 'probably', 'actually', 'because', 'before', 'between',
  'something', 'everything', 'nothing', 'anything', 'someone', 'everyone', 'keyboard', 'HeliBoard',
  'typing', 'voice', 'speech', 'privacy', 'offline', 'local', 'open', 'source', 'theme', 'layout',
  'clipboard', 'emoji', 'language', 'settings', 'dictionary', 'custom', 'message', 'email', 'note',
  'notes', 'draft', 'write', 'writing', 'text', 'words', 'word', 'search', 'copy', 'paste', 'undo',
  'redo', 'select', 'screen', 'phone', 'tablet', 'desktop', 'browser', 'audio', 'microphone',
  'recognition', 'dictation', 'fast', 'clean', 'simple', 'smooth', 'smart', 'modern', 'beautiful',
  'support', 'update', 'version', 'check', 'send', 'share', 'save', 'load', 'export', 'import',
  'backup', 'restore', 'reset', 'default', 'light', 'dark', 'ocean', 'forest', 'indigo', 'sand',
  'meeting', 'schedule', 'project', 'review', 'question', 'answer', 'help', 'right', 'left',
  'should', 'through', 'still', 'again', 'might', 'world', 'going', 'doing', 'being', 'while',
  'where', 'every', 'under', 'found', 'great', 'house', 'small', 'large', 'place', 'different',
  'number', 'change', 'point', 'home', 'kind', 'need', 'keep', 'start', 'open', 'close', 'build',
  'system', 'feature', 'control', 'button', 'space', 'shift', 'enter', 'delete', 'cursor',
  'happy', 'excited', 'welcome', 'ready', 'quick', 'brown', 'fox', 'jumps', 'lazy', 'dog',
];

const NEXT_WORD_MAP: Record<string, string[]> = {
  i: ['am', 'have', 'think', 'will', 'can'],
  hello: ['world', 'there', 'everyone'],
  thank: ['you', 'goodness', 'everyone'],
  thanks: ['for', 'so', 'a'],
  good: ['morning', 'afternoon', 'evening', 'idea'],
  how: ['are', 'is', 'do', 'about'],
  are: ['you', 'we', 'they'],
  this: ['is', 'keyboard', 'looks', 'works'],
  that: ['is', 'would', 'sounds'],
  it: ['is', 'works', 'looks'],
  we: ['can', 'are', 'have', 'will'],
  you: ['can', 'are', 'have', 'want'],
  the: ['keyboard', 'quick', 'best', 'new'],
  my: ['favorite', 'keyboard', 'notes'],
  please: ['send', 'let', 'check'],
  see: ['you', 'the', 'what'],
  let: ['me', 'us'],
  have: ['a', 'been', 'some'],
  sound: ['great', 'good'],
  sounds: ['great', 'good', 'perfect'],
  looking: ['good', 'forward', 'great'],
  voice: ['input', 'typing', 'dictation'],
  privacy: ['first', 'focused'],
};

const TYPO_FIXES: Record<string, string> = {
  teh: 'the',
  adn: 'and',
  hte: 'the',
  recieve: 'receive',
  definately: 'definitely',
  seperate: 'separate',
  occured: 'occurred',
  becuase: 'because',
  untill: 'until',
  writting: 'writing',
  keybaord: 'keyboard',
  keybord: 'keyboard',
  voic: 'voice',
  thnaks: 'thanks',
  hellp: 'hello',
  helo: 'hello',
  wrod: 'word',
  dont: "don't",
  cant: "can't",
  wont: "won't",
  im: "I'm",
  ive: "I've",
  youre: "you're",
  thats: "that's",
  didnt: "didn't",
  doesnt: "doesn't",
  wasnt: "wasn't",
  isnt: "isn't",
};

function editDistance(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 2) return 99;
  const dp: number[][] = Array.from({ length: a.length + 1 }, () =>
    new Array(b.length + 1).fill(0),
  );
  for (let i = 0; i <= a.length; i++) dp[i][0] = i;
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost,
      );
    }
  }
  return dp[a.length][b.length];
}

export function getCurrentWordInfo(text: string, cursor: number): {
  word: string;
  start: number;
  end: number;
  prevWord: string;
} {
  const safeCursor = Math.max(0, Math.min(cursor, text.length));
  const before = text.slice(0, safeCursor);
  const after = text.slice(safeCursor);

  const leftMatch = before.match(/[\p{L}\p{N}'-]+$/u);
  const rightMatch = after.match(/^[\p{L}\p{N}'-]+/u);

  const start = leftMatch ? safeCursor - leftMatch[0].length : safeCursor;
  const end = rightMatch ? safeCursor + rightMatch[0].length : safeCursor;
  const word = text.slice(start, end);

  const prevSlice = text.slice(0, start).trimEnd();
  const prevMatch = prevSlice.match(/[\p{L}\p{N}'-]+$/u);
  const prevWord = prevMatch ? prevMatch[0] : '';

  return { word, start, end, prevWord };
}

export function matchCase(source: string, target: string): string {
  if (!source) return target;
  if (source.length > 1 && source === source.toUpperCase() && /[A-Z]/.test(source)) {
    return target.toUpperCase();
  }
  if (source[0] === source[0].toUpperCase() && /[A-Z]/.test(source[0])) {
    return target[0].toUpperCase() + target.slice(1);
  }
  return target;
}

export function getSuggestions(opts: {
  word: string;
  prevWord: string;
  personalWords: PersonalWord[];
  learnedWords: Record<string, number>;
  customWords: string[];
  nextWordPrediction: boolean;
  limit?: number;
}): { text: string; isCorrection?: boolean; shortcutFor?: string }[] {
  const {
    word,
    prevWord,
    personalWords,
    learnedWords,
    customWords,
    nextWordPrediction,
    limit = 3,
  } = opts;

  const trimmed = word.trim();
  const lower = trimmed.toLowerCase();

  // Next word prediction when no active word is being typed
  if (!trimmed) {
    if (!nextWordPrediction) return [];
    const nexts = NEXT_WORD_MAP[prevWord.toLowerCase()] ?? ['the', 'I', 'and'];
    return nexts.slice(0, limit).map((text) => ({ text }));
  }

  const results: { text: string; score: number; isCorrection?: boolean; shortcutFor?: string }[] = [];
  const seen = new Set<string>();

  const push = (text: string, score: number, isCorrection = false, shortcutFor?: string) => {
    const k = text.toLowerCase();
    if (seen.has(k)) return;
    seen.add(k);
    results.push({ text, score, isCorrection, shortcutFor });
  };

  // 1. Personal dictionary shortcuts (highest priority)
  for (const entry of personalWords) {
    if (entry.shortcut && entry.shortcut.toLowerCase() === lower) {
      push(entry.word, 1000, true, entry.shortcut);
    } else if (entry.word.toLowerCase().startsWith(lower)) {
      push(matchCase(trimmed, entry.word), 450);
    }
  }

  // 2. Direct typo map
  const directFix = TYPO_FIXES[lower];
  if (directFix) {
    push(matchCase(trimmed, directFix), 600, true);
  }

  // 3. Learned user words
  for (const [lw, count] of Object.entries(learnedWords)) {
    if (lw.toLowerCase().startsWith(lower) && lw.toLowerCase() !== lower) {
      push(matchCase(trimmed, lw), 300 + Math.min(count * 10, 120));
    }
  }

  // 4. Custom imported wordlist + built-in dictionary prefix match
  const pool = [...customWords, ...BASE_WORDS];
  for (const candidate of pool) {
    const cLow = candidate.toLowerCase();
    if (cLow === lower) {
      push(candidate, 500);
    } else if (cLow.startsWith(lower)) {
      push(matchCase(trimmed, candidate), 200 - candidate.length);
    }
  }

  // 5. Fuzzy edit-distance correction if few prefix hits
  if (results.length < limit && lower.length >= 3) {
    for (const candidate of pool) {
      const dist = editDistance(lower, candidate.toLowerCase());
      if (dist > 0 && dist <= 2) {
        push(matchCase(trimmed, candidate), 120 - dist * 35, true);
      }
    }
  }

  results.sort((a, b) => b.score - a.score);
  return results.slice(0, limit).map(({ text, isCorrection, shortcutFor }) => ({
    text,
    isCorrection,
    shortcutFor,
  }));
}

export function getAutoCorrection(
  word: string,
  personalWords: PersonalWord[],
): string | null {
  const lower = word.toLowerCase();
  const shortcut = personalWords.find(
    (p) => p.shortcut && p.shortcut.toLowerCase() === lower,
  );
  if (shortcut) return shortcut.word;
  const fix = TYPO_FIXES[lower];
  if (fix) return matchCase(word, fix);
  return null;
}

export function parseWordlistFile(content: string): string[] {
  return Array.from(
    new Set(
      content
        .split(/[\r\n,;]+/)
        .map((line) => line.trim().split(/\s+/)[0])
        .filter((w) => w && w.length >= 2 && w.length <= 40),
    ),
  ).slice(0, 5000);
}

export interface EmojiCategoryData {
  id: string;
  label: string;
  icon: string;
  assetPath?: string;
  emojis: string[];
}

// Instant fallback subset so the emoji panel paints immediately before async asset fetch completes
export const EMOJI_CATEGORIES_META: EmojiCategoryData[] = [
  {
    id: 'recent',
    label: 'Recent',
    icon: '🕘',
    emojis: [],
  },
  {
    id: 'smileys',
    label: 'Smileys',
    icon: '😀',
    assetPath: '/assets/emoji/SMILEYS_AND_EMOTION.txt',
    emojis: ['😀', '😃', '😄', '😁', '😆', '😅', '🤣', '😂', '🙂', '😉', '😊', '🥰', '😍', '🤩', '😘', '😋', '😎', '🤔', '🫡', '😴', '🥳', '😭', '😤', '❤️', '🔥', '✨', '👍', '👏', '🙏'],
  },
  {
    id: 'people',
    label: 'People',
    icon: '👋',
    assetPath: '/assets/emoji/PEOPLE_AND_BODY.txt',
    emojis: ['👋', '🤚', '👌', '✌️', '🤞', '🤟', '👍', '👎', '👏', '🙌', '🤝', '🙏', '💪', '🧠', '👀', '🫶'],
  },
  {
    id: 'animals',
    label: 'Nature',
    icon: '🐶',
    assetPath: '/assets/emoji/ANIMALS_AND_NATURE.txt',
    emojis: ['🐶', '🐱', '🦊', '🐻', '🐼', '🦁', '🐸', '🦋', '🌸', '🌺', '🌿', '🌳', '☀️', '🌙', '⭐', '⚡'],
  },
  {
    id: 'food',
    label: 'Food',
    icon: '🍕',
    assetPath: '/assets/emoji/FOOD_AND_DRINK.txt',
    emojis: ['🍎', '🍓', '🍌', '🥑', '🍕', '🍔', '🌮', '🍣', '🍜', '🍰', '🍫', '☕', '🍵', '🧃'],
  },
  {
    id: 'activities',
    label: 'Activity',
    icon: '⚽',
    assetPath: '/assets/emoji/ACTIVITIES.txt',
    emojis: ['⚽', '🏀', '🎾', '🎮', '🎲', '🎨', '🎵', '🎸', '🎬', '🏆', '🎉', '🎊', '🎯'],
  },
  {
    id: 'travel',
    label: 'Travel',
    icon: '✈️',
    assetPath: '/assets/emoji/TRAVEL_AND_PLACES.txt',
    emojis: ['🚗', '🚕', '🚌', '🚆', '✈️', '🚀', '⛵', '🏠', '🏢', '🏔️', '🏖️', '🌍', '🗺️'],
  },
  {
    id: 'objects',
    label: 'Objects',
    icon: '💡',
    assetPath: '/assets/emoji/OBJECTS.txt',
    emojis: ['📱', '💻', '⌨️', '🎧', '🎤', '📷', '💡', '🔋', '📚', '✏️', '🔒', '🔑', '⏰', '📌'],
  },
  {
    id: 'symbols',
    label: 'Symbols',
    icon: '💯',
    assetPath: '/assets/emoji/SYMBOLS.txt',
    emojis: ['❤️', '🧡', '💛', '💚', '💙', '💜', '✅', '❌', '⚠️', 'ℹ️', '➡️', '⬅️', '⬆️', '⬇️', '💯', '♻️'],
  },
  {
    id: 'flags',
    label: 'Flags',
    icon: '🏁',
    assetPath: '/assets/emoji/FLAGS.txt',
    emojis: ['🏁', '🚩', '🏳️‍🌈', '🇺🇸', '🇬🇧', '🇩🇪', '🇫🇷', '🇪🇸', '🇮🇹', '🇮🇷', '🇯🇵', '🇰🇷', '🇧🇷', '🇨🇦'],
  },
  {
    id: 'emoticons',
    label: 'Emoticons',
    icon: ':-)',
    assetPath: '/assets/emoji/EMOTICONS.txt',
    emojis: [':-)', ':-D', ';-)', ':-P', ':-(', '¯\\_(ツ)_/¯', '(╯°□°)╯︵ ┻━┻', 'ಠ_ಠ', '♡(ŐωŐ人)'],
  },
];

// Uses Intl.Segmenter when available to split multi-codepoint emoji clusters accurately
export function splitEmojis(text: string): string[] {
  const cleaned = text.replace(/\r?\n/g, ' ').trim();
  if (!cleaned) return [];
  // Emoticons file is whitespace-separated ASCII
  if (/^[:;()¯\-_/\s]+/.test(cleaned) && cleaned.includes(' ')) {
    return cleaned.split(/\s+/).filter(Boolean);
  }
  // If tokens contain spaces (some files separate by newlines or spaces)
  const rawTokens = cleaned.includes('\n') ? cleaned.split(/\n+/) : [cleaned];
  const out: string[] = [];
  const segmenter =
    typeof Intl !== 'undefined' && 'Segmenter' in Intl
      ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
      : null;

  for (const tok of rawTokens) {
    const t = tok.trim();
    if (!t) continue;
    if (segmenter) {
      for (const seg of segmenter.segment(t)) {
        const g = seg.segment.trim();
        if (g) out.push(g);
      }
    } else {
      out.push(...Array.from(t).filter((c) => c.trim().length > 0));
    }
  }
  return Array.from(new Set(out));
}

const cache = new Map<string, string[]>();

export async function loadEmojiCategory(category: EmojiCategoryData): Promise<string[]> {
  if (!category.assetPath) return category.emojis;
  const cached = cache.get(category.id);
  if (cached) return cached;

  try {
    const res = await fetch(category.assetPath);
    if (!res.ok) return category.emojis;
    const text = await res.text();
    const lines = text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith('#'));

    let result: string[] = [];
    if (category.id === 'emoticons') {
      result = lines.flatMap((l) => l.split(/\s+/).filter(Boolean));
    } else {
      const joined = lines.join('');
      result = splitEmojis(joined);
    }
    if (result.length === 0) return category.emojis;
    // Deduplicate and cap huge skin-tone dumps for crisp scrolling
    const finalItems = Array.from(new Set(result)).slice(0, 320);
    cache.set(category.id, finalItems);
    return finalItems;
  } catch {
    return category.emojis;
  }
}

// Common keyword search table for instant offline emoji search
export const EMOJI_KEYWORDS: Record<string, string> = {
  '😀': 'grin happy smile face',
  '😃': 'smile happy joy',
  '😄': 'smile laugh happy',
  '😁': 'grin beam happy',
  '😆': 'laugh haha',
  '😅': 'sweat smile relief',
  '🤣': 'rofl laugh cry',
  '😂': 'lol tears joy laugh',
  '😉': 'wink',
  '😊': 'blush smile happy',
  '🥰': 'love hearts adore',
  '😍': 'love heart eyes',
  '🤩': 'star excited',
  '😘': 'kiss love',
  '😎': 'cool sunglasses',
  '🤔': 'think hmm',
  '😴': 'sleep tired zzz',
  '🥳': 'party celebrate',
  '😭': 'cry sad tears',
  '😤': 'angry huff',
  '❤️': 'heart love red',
  '🔥': 'fire hot lit flame',
  '✨': 'sparkles shine stars',
  '👍': 'thumbs up ok yes like good',
  '👎': 'thumbs down no bad dislike',
  '👏': 'clap applause bravo',
  '🙏': 'pray thanks please',
  '👋': 'wave hello hi bye',
  '💪': 'strong muscle gym',
  '🧠': 'brain smart think',
  '👀': 'eyes look see',
  '🐶': 'dog puppy pet',
  '🐱': 'cat kitty pet',
  '🍕': 'pizza food',
  '🍔': 'burger food',
  '☕': 'coffee drink morning',
  '🍵': 'tea drink',
  '🎉': 'party celebrate tada',
  '🚀': 'rocket launch space fast',
  '✈️': 'plane airplane travel flight',
  '📱': 'phone mobile smartphone',
  '💻': 'laptop computer code',
  '⌨️': 'keyboard type',
  '🎤': 'mic microphone voice audio',
  '💡': 'idea bulb light',
  '✅': 'check done yes ok',
  '❌': 'cross no cancel error',
  '⚠️': 'warning alert',
  '💯': 'hundred perfect score',
};

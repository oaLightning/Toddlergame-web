import { shuffled } from '../learning';
import type { Exercise, Lesson } from '../types';

// Short, familiar words with the letter inside or at the end, so looking
// only at the first tile of each word won't always solve the search.
const findWords: Record<string, string[]> = {
  א: ['אבא', 'אמא', 'סבא', 'סבתא', 'כיסא', 'דשא'],
  ב: ['לב', 'דוב', 'כלב', 'ארנב', 'אבא', 'כובע'],
  ג: ['דג', 'חג', 'עוגה', 'עגלה', 'דגל', 'אגס'],
  ד: ['יד', 'ילד', 'ורד', 'כדור', 'מדבקה', 'גלידה'],
};

/** Deal once when a book opens. Leave the canonical pages and clip IDs intact. */
export function replayLesson(lesson: Lesson): Lesson {
  const target = lesson.pages[0]?.target;
  if (lesson.theme !== 'hebrew' || !target || !findWords[target]) return lesson;
  const pageId = (suffix: string) => lesson.id + '-' + suffix;
  const wordPages = lesson.pages.filter(p => p.id === pageId('words') || p.id === pageId('more-words'));
  const words = shuffled(wordPages.flatMap(p => (p.examples ?? []).map((example, i) => ({
    ...example, audioId: `${lesson.id}.${p.id}.example.${i}`,
  }))));
  const pool = lesson.pages.find(p => p.wordChoicePool)?.wordChoicePool;
  if (words.length < 7 || !pool) return lesson;

  const first = words.find(e => e.word.length <= 4)?.word ?? words[0].word;
  const second = shuffled(findWords[target].filter(word => word !== first))[0];
  const previous = lesson.pages.find(p => p.id === pageId('review'))?.target;
  const letters = shuffled([...'אבגדהוזחט'].filter(letter => letter !== target && letter !== previous));
  if (previous) letters.unshift(previous);
  const answers = shuffled(pool.filter(c => c.correct));
  const used = new Set(answers.map(c => c.emoji));
  const others = shuffled(pool.filter(c => !c.correct)).filter(c => {
    if (!c.emoji || used.has(c.emoji)) return false;
    used.add(c.emoji);
    return true;
  });

  if (answers.length < 7 || others.length < 6) return lesson;

  const pages = lesson.pages.map((page): Exercise => {
    if (page.id === pageId('hello')) return {...page, examples: words.slice(0, 1)};
    if (page.id === pageId('words')) return {...page, examples: words.slice(1, 4)};
    if (page.id === pageId('more-words')) return {...page, examples: words.slice(4, 7)};
    if (page.id === pageId('find-name')) return {...page, text: shuffled([first, second]).join(' ')};
    if (page.id === pageId('letter-hunt')) {
      const hits = Math.random() < 0.5 ? 2 : 3;
      const tiles = [...Array(hits).fill(target), ...letters.slice(0, 2 + Math.floor(Math.random() * 3))];
      return {...page, text: shuffled(tiles).join(' ')};
    }
    if (page.wordChoicePool && page.choices) {
      // Deal without replacement across the three picture activities.
      const count = page.kind === 'match' ? 1 : Math.random() < 0.5 ? 2 : 3;
      const choices = [...answers.splice(0, count), ...others.splice(0, page.choices.length - count)];
      return {...page, choices, wordChoicePool: undefined};
    }
    return page;
  });
  return {...lesson, pages};
}

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createServer } from 'vite';
import type { Lesson } from '../src/types.ts';

test('Hebrew replays vary tasks while preserving recordings, page IDs and learning goals', async () => {
  const server = await createServer({
    server: { middlewareMode: true }, appType: 'custom', optimizeDeps: { noDiscovery: true, entries: [] },
  });
  try {
    const { lessons } = await server.ssrLoadModule('/src/content/index.ts') as { lessons: Lesson[] };
    const { replayLesson } = await server.ssrLoadModule('/src/content/replay.ts');
    const clips = JSON.parse(readFileSync('public/audio/manifest.json', 'utf8'));
    for (const id of ['he-alef', 'he-bet', 'he-gimel', 'he-dalet']) {
      const book = lessons.find(l => l.id === id)!;
      const before = structuredClone(book);
      const target = book.pages[0].target!;
      const variants = new Map<string, Set<string>>();
      for (let i = 0; i < 40; i++) {
        const { pages }: Lesson = replayLesson(book);
        assert.deepEqual(pages.map(p => p.id), book.pages.map(p => p.id));
        const seenWords = new Set<string>();
        const pictures = new Set<string>();
        for (const p of pages) {
          const values = variants.get(p.id) ?? new Set<string>();
          variants.set(p.id, values);
          if (p.examples) {
            values.add(p.examples.map(e => e.word).sort().join(' '));
            for (const e of p.examples) {
              assert.ok(e.word.startsWith(target));
              assert.equal(clips[e.audioId!].text, e.word);
              assert.equal(clips[e.audioId!].status, 'ready');
              seenWords.add(e.word);
            }
          }
          if (p.kind === 'find') {
            values.add(p.text!);
            const words = p.text!.split(' ');
            assert.ok(words.filter(w => w.includes(target)).length >= 2);
            assert.ok(words.some(w => w !== target));
            if (p.id.endsWith('find-name')) {
              assert.equal(words.length, 2);
              assert.notEqual(words[0], words[1]);
              assert.ok(words.some(w => w.slice(1).includes(target)));
            }
          }
          if (p.choices?.some(c => c.emoji)) {
            const correct = p.choices.filter(c => c.correct);
            values.add(correct.map(c => c.label).sort().join(' '));
            assert.equal(p.choices.length, p.kind === 'match' ? 3 : 4);
            assert.ok(p.kind === 'match' ? correct.length === 1 : [2, 3].includes(correct.length));
            for (const c of p.choices) {
              assert.equal(c.correct, c.label.startsWith(target));
              assert.ok(c.emoji && !pictures.has(c.emoji));
              pictures.add(c.emoji);
            }
          }
        }
        assert.equal(seenWords.size, 7);
        assert.equal(pictures.size, 11);
      }
      for (const suffix of ['hello', 'words', 'more-words', 'find-name', 'letter-hunt', 'choose', 'paint', 'more-choices']) {
        assert.ok(variants.get(id + '-' + suffix)!.size > 1, suffix);
      }
      assert.deepEqual(book, before);
    }
    const english = lessons.find(l => l.id === 'en-s')!;
    assert.equal(replayLesson(english), english);
  } finally {
    await server.close();
  }
});

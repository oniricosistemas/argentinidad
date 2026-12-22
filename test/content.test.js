import test from 'node:test';
import assert from 'node:assert/strict';
import { STORY_CHAPTERS, storyChapter } from '../src/story.js';

test('the Historia option has four original chapters with bounded navigation', () => {
  assert.equal(STORY_CHAPTERS.length, 4);
  assert.ok(STORY_CHAPTERS.every((chapter) => chapter.title && chapter.text.length > 80 && chapter.hint));
  assert.equal(storyChapter(-1).id, STORY_CHAPTERS[0].id);
  assert.equal(storyChapter(99).id, STORY_CHAPTERS[3].id);
});

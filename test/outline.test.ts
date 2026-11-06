import { beforeEach, describe, expect, it } from 'vitest';
import { buildOutline, slugify } from '../src/outline.js';

describe('buildOutline', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    document.head.innerHTML = '';
  });

  it('lists headings with their level and assigns ids', () => {
    document.body.innerHTML = `
      <h1>First</h1>
      <h2 id="existing">Second</h2>
    `;
    const outline = buildOutline();
    expect(outline).toEqual([
      { id: 'first', kind: 'heading', level: 1, text: 'First' },
      { id: 'existing', kind: 'heading', level: 2, text: 'Second' },
    ]);
    expect(document.querySelector('h1')?.id).toBe('first');
    expect(document.querySelector('h2')?.id).toBe('existing');
  });

  it('includes only paragraphs long enough', () => {
    document.body.innerHTML = `
      <h2>Intro</h2>
      <p>short</p>
      <p>${'word '.repeat(40)}</p>
    `;
    const paragraphs = buildOutline().filter((item) => item.kind === 'paragraph');
    expect(paragraphs).toHaveLength(1);
    expect(paragraphs[0]?.text.length).toBeGreaterThan(80);
  });

  it('skips hidden elements', () => {
    document.body.innerHTML = `
      <h2 style="display:none">Hidden heading</h2>
      <h2>Visible</h2>
      <div aria-hidden="true"><h3>Also hidden</h3></div>
    `;
    const outline = buildOutline();
    expect(outline.map((item) => item.text)).toEqual(['Visible']);
  });

  it('skips paragraph text already inside a heading', () => {
    document.body.innerHTML = `
      <h2><p>${'nested '.repeat(40)}</p></h2>
    `;
    expect(buildOutline().filter((item) => item.kind === 'paragraph')).toHaveLength(0);
  });

  it('avoids duplicate ids', () => {
    document.body.innerHTML = `
      <h2>Same title</h2>
      <h2>Same title</h2>
    `;
    const outline = buildOutline();
    expect(outline[0]?.id).not.toBe(outline[1]?.id);
  });

  it('respects the limit', () => {
    document.body.innerHTML = Array.from({ length: 30 }, (_, i) => `<h2>Heading ${i}</h2>`).join('');
    expect(buildOutline({ limit: 5 })).toHaveLength(5);
  });

  it('collapses whitespace in text', () => {
    document.body.innerHTML = `<h2>  Spaced\n   out   text </h2>`;
    expect(buildOutline()[0]?.text).toBe('Spaced out text');
  });
});

describe('slugify', () => {
  it('lowercases and hyphenates', () => {
    expect(slugify('Hello World 123')).toBe('hello-world-123');
  });

  it('drops punctuation', () => {
    expect(slugify('What’s new?!')).toBe('whats-new');
  });

  it('falls back when nothing remains', () => {
    expect(slugify('!!!')).toBe('section');
  });
});

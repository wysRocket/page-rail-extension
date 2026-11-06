export interface OutlineItem {
  id: string;
  kind: 'heading' | 'paragraph';
  level: number;
  text: string;
}

const HEADING_SELECTOR = 'h1, h2, h3, h4, h5, h6';
const PARAGRAPH_SELECTOR = 'p';
const SKIPPED_ANCESTORS = 'script, style, noscript, template, svg, canvas, [aria-hidden="true"]';

/** Elements that never carry readable content. */
function isHidden(element: Element): boolean {
  if (element.closest(SKIPPED_ANCESTORS)) return true;
  const style = element.ownerDocument.defaultView?.getComputedStyle(element);
  if (!style) return false;
  return style.display === 'none' || style.visibility === 'hidden';
}

function visibleText(element: Element): string {
  return (element.textContent ?? '').replace(/\s+/g, ' ').trim();
}

/**
 * Build an outline of the page's headings and paragraphs.
 *
 * Paragraphs are included only when they are long enough to be worth jumping
 * to, which keeps the rail useful on text pages and quiet on app UIs.
 */
export function buildOutline(options: { minParagraphLength?: number; limit?: number } = {}): OutlineItem[] {
  const minParagraphLength = options.minParagraphLength ?? 80;
  const limit = options.limit ?? 200;
  const documentRef = document;
  const slug = new SlugAllocator(documentRef);
  const items: OutlineItem[] = [];

  const headings = [...documentRef.querySelectorAll(HEADING_SELECTOR)].filter((el) => !isHidden(el));
  for (const heading of headings) {
    const id = slug.claim(heading, visibleText(heading) || `section-${items.length + 1}`);
    const level = Number(heading.tagName.slice(1));
    items.push({ id, kind: 'heading', level, text: visibleText(heading) || '(untitled)' });
    if (items.length >= limit) return items;
  }

  const paragraphs = [...documentRef.querySelectorAll(PARAGRAPH_SELECTOR)].filter(
    (el) => !isHidden(el) && visibleText(el).length >= minParagraphLength,
  );
  for (const paragraph of paragraphs) {
    // Skip paragraphs already covered by a heading's own text.
    if (headings.some((heading) => heading.contains(paragraph))) continue;
    const id = slug.claim(paragraph, `paragraph-${items.length + 1}`);
    items.push({ id, kind: 'paragraph', level: 0, text: visibleText(paragraph).slice(0, 180) });
    if (items.length >= limit) break;
  }

  return items;
}

/**
 * Assigns a stable id to an element, reusing an existing id when the element
 * already has one so page anchors keep working.
 */
class SlugAllocator {
  private readonly used = new Set<string>();
  constructor(private readonly documentRef: Document) {}

  claim(element: Element, preferred: string): string {
    const existing = element.id;
    if (existing && !this.used.has(existing)) {
      this.used.add(existing);
      return existing;
    }
    const base = slugify(preferred);
    let candidate = base;
    let counter = 2;
    while (this.used.has(candidate) || this.documentRef.getElementById(candidate)) {
      candidate = `${base}-${counter}`;
      counter += 1;
    }
    this.used.add(candidate);
    element.id = candidate;
    return candidate;
  }
}

export function slugify(text: string): string {
  const slug = text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 48);
  return slug || 'section';
}

export interface RailOptions {
  enabled: boolean;
  minParagraphLength: number;
  limit: number;
}

export const DEFAULT_OPTIONS: RailOptions = {
  enabled: true,
  minParagraphLength: 80,
  limit: 200,
};

export const RAIL_ELEMENT_ID = 'page-rail-panel';
export const RAIL_CONTENT_CLASS = 'page-rail-content';

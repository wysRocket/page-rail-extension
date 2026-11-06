import { buildOutline, DEFAULT_OPTIONS, RAIL_CONTENT_CLASS, RAIL_ELEMENT_ID, type RailOptions } from './outline.js';

const RAIL_WIDTH = 300;
const RAIL_STYLE = `
#${RAIL_ELEMENT_ID} {
  position: fixed;
  top: 0;
  right: 0;
  width: ${RAIL_WIDTH}px;
  height: 100vh;
  box-sizing: border-box;
  background: #14161a;
  color: #e8e8e8;
  border-left: 1px solid #2c313a;
  font: 13px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  z-index: 2147483646;
  display: flex;
  flex-direction: column;
  transform: translateX(100%);
  transition: transform 160ms ease-out;
}
#${RAIL_ELEMENT_ID}.page-rail-open { transform: translateX(0); }
#${RAIL_ELEMENT_ID} header {
  padding: 12px 14px;
  border-bottom: 1px solid #2c313a;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}
#${RAIL_ELEMENT_ID} header strong { font-size: 13px; }
#${RAIL_ELEMENT_ID} header button {
  background: transparent;
  border: 0;
  color: #9aa4b2;
  cursor: pointer;
  font-size: 16px;
  line-height: 1;
  padding: 2px 6px;
}
#${RAIL_ELEMENT_ID} ol { list-style: none; margin: 0; padding: 8px 0; overflow-y: auto; }
#${RAIL_ELEMENT_ID} li { margin: 0; }
#${RAIL_ELEMENT_ID} button.item {
  display: block;
  width: 100%;
  text-align: left;
  background: transparent;
  border: 0;
  color: #cfd6e0;
  cursor: pointer;
  padding: 6px 14px;
  font: inherit;
}
#${RAIL_ELEMENT_ID} button.item:hover { background: #1d2128; color: #fff; }
#${RAIL_ELEMENT_ID} button.item.active { background: #223047; color: #fff; }
#${RAIL_ELEMENT_ID} button.item[data-kind="paragraph"] { color: #93a0b0; padding-left: 26px; }
#${RAIL_ELEMENT_ID} button.item[data-level="2"] { padding-left: 24px; }
#${RAIL_ELEMENT_ID} button.item[data-level="3"] { padding-left: 34px; }
#${RAIL_ELEMENT_ID} button.item[data-level="4"] { padding-left: 44px; }
#${RAIL_ELEMENT_ID} button.item[data-level="5"] { padding-left: 54px; }
#${RAIL_ELEMENT_ID} button.item[data-level="6"] { padding-left: 64px; }
body.page-rail-shifted { margin-right: ${RAIL_WIDTH}px; }
`;

function applyShift(open: boolean): void {
  document.body?.classList.toggle('page-rail-shifted', open);
}

function scrollToItem(id: string): void {
  const target = document.getElementById(id);
  if (!target) return;
  target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  target.classList.add('page-rail-target');
  window.setTimeout(() => target.classList.remove('page-rail-target'), 1200);
}

function renderItems(container: HTMLElement, itemId: string): void {
  const outline = buildOutline();
  container.replaceChildren();
  const list = document.createElement('ol');
  for (const item of outline) {
    const li = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'item';
    button.dataset.kind = item.kind;
    button.dataset.level = String(item.level);
    button.textContent = item.text;
    if (item.id === itemId) button.classList.add('active');
    button.addEventListener('click', () => scrollToItem(item.id));
    li.append(button);
    list.append(li);
  }
  container.append(list);
}

function mount(options: RailOptions): void {
  if (document.getElementById(RAIL_ELEMENT_ID)) return;

  const style = document.createElement('style');
  style.textContent = RAIL_STYLE;
  document.head.append(style);

  const panel = document.createElement('aside');
  panel.id = RAIL_ELEMENT_ID;
  panel.setAttribute('aria-label', 'Page outline');

  const header = document.createElement('header');
  const title = document.createElement('strong');
  title.textContent = 'Page rail';
  const close = document.createElement('button');
  close.type = 'button';
  close.textContent = '×';
  close.setAttribute('aria-label', 'Close the reading rail');
  close.addEventListener('click', () => setOpen(false));
  header.append(title, close);

  const content = document.createElement('div');
  content.className = RAIL_CONTENT_CLASS;

  panel.append(header, content);
  document.body.append(panel);

  setOpen(options.enabled, content);
}

async function setOpen(open: boolean, content?: HTMLElement): Promise<void> {
  const panel = document.getElementById(RAIL_ELEMENT_ID);
  if (!panel) return;
  panel.classList.toggle('page-rail-open', open);
  applyShift(open);
  if (open) {
    const target = content ?? panel.querySelector<HTMLElement>(`.${RAIL_CONTENT_CLASS}`);
    if (target) renderItems(target, '');
  }
  await chrome.storage.sync.set({ enabled: open });
}

async function main(): Promise<void> {
  const stored = (await chrome.storage.sync.get(DEFAULT_OPTIONS)) as Partial<RailOptions>;
  const options: RailOptions = { ...DEFAULT_OPTIONS, ...stored };
  mount(options);

  chrome.runtime.onMessage.addListener((message) => {
    if (message && message.type === 'page-rail-toggle') {
      const panel = document.getElementById(RAIL_ELEMENT_ID);
      const next = !panel?.classList.contains('page-rail-open');
      void setOpen(next);
    }
  });
}

void main();

import { DEFAULT_OPTIONS, type RailOptions } from './outline.js';

const toggle = document.querySelector<HTMLButtonElement>('#toggle');
const optionsButton = document.querySelector<HTMLButtonElement>('#options');

async function init(): Promise<void> {
  toggle?.addEventListener('click', async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) return;
    await chrome.tabs.sendMessage(tab.id, { type: 'page-rail-toggle' }).catch(() => {
      // The content script is not loaded on this tab (for example a Web Store page).
    });
    window.close();
  });

  optionsButton?.addEventListener('click', () => {
    void chrome.runtime.openOptionsPage();
  });

  const stored = (await chrome.storage.sync.get(DEFAULT_OPTIONS)) as Partial<RailOptions>;
  document.title = stored.enabled === false ? 'Page Rail (off)' : 'Page Rail (on)';
}

void init();

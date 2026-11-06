import { DEFAULT_OPTIONS, type RailOptions } from './outline.js';

const form = document.querySelector<HTMLFormElement>('#options-form');
const minLength = document.querySelector<HTMLInputElement>('#min-length');
const limit = document.querySelector<HTMLInputElement>('#limit');
const submit = document.querySelector<HTMLButtonElement>('button[type="submit"]');

async function init(): Promise<void> {
  const stored = (await chrome.storage.sync.get(DEFAULT_OPTIONS)) as Partial<RailOptions>;
  if (minLength) minLength.value = String(stored.minParagraphLength ?? DEFAULT_OPTIONS.minParagraphLength);
  if (limit) limit.value = String(stored.limit ?? DEFAULT_OPTIONS.limit);

  form?.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!minLength || !limit || !submit) return;
    const next: RailOptions = {
      enabled: stored.enabled ?? DEFAULT_OPTIONS.enabled,
      minParagraphLength: Number(minLength.value) || DEFAULT_OPTIONS.minParagraphLength,
      limit: Number(limit.value) || DEFAULT_OPTIONS.limit,
    };
    await chrome.storage.sync.set(next);
    submit.textContent = 'Saved';
  });
}

void init();

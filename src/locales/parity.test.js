import { createIntl } from 'react-intl';
import locales from './index';
import { flattenMessages } from '../lib/utils';

// A key missing from one locale shows on screen as the key itself (or as the
// English default, in the places that carry one) — in a language the person
// chose precisely so as not to read English.
const flat = Object.fromEntries(
  Object.entries(locales).map(([code, { messages }]) => [code, flattenMessages(messages)])
);

describe.each(Object.keys(locales).filter((code) => code !== 'en'))('%s locale', (locale) => {
  it('has exactly the keys of en', () => {
    const keys = Object.keys(flat[locale]);
    const base = Object.keys(flat.en);
    expect(base.filter((k) => !(k in flat[locale]))).toEqual([]);
    expect(keys.filter((k) => !(k in flat.en))).toEqual([]);
  });

  it('translates the backend-offline title rather than copying the English', () => {
    expect(flat[locale]['backend_offline.title']).not.toBe(flat.en['backend_offline.title']);
  });

  it('has no empty text', () => {
    expect(Object.entries(flat[locale]).filter(([, v]) => v === '')).toEqual([]);
  });
});

// A tag with no handler makes react-intl throw, which takes the page down.
// pages/_app.js supplies handlers for these tags only.
const HANDLED_TAGS = ['strong'];

describe.each(Object.keys(locales))('%s message formatting', (locale) => {
  it('uses only tags the app has a handler for', () => {
    const unhandled = Object.entries(flat[locale]).flatMap(([key, text]) =>
      [...String(text).matchAll(/<\/?([a-zA-Z][\w-]*)\s*\/?>/g)]
        .map((match) => match[1])
        .filter((tag) => !HANDLED_TAGS.includes(tag))
        .map((tag) => `${key}: <${tag}>`)
    );
    expect(unhandled).toEqual([]);
  });

  it('renders every message with the values supplied by the English UI', () => {
    const intl = createIntl({
      locale,
      messages: flat[locale],
      defaultRichTextElements: { strong: (parts) => parts.join('') },
      onError: (error) => { throw error; },
    });
    for (const [id, source] of Object.entries(flat.en)) {
      const names = [...source.matchAll(/\{(\w+)\}/g)].map((match) => match[1]);
      const values = Object.fromEntries(names.map((name) => [name, `__${name}__`]));
      const result = intl.formatMessage({ id }, values);
      for (const name of names) {
        // Other languages translate "online" inline, keeping the emphasis.
        if (name === 'online' && flat[locale][id].includes('<strong>')) continue;
        expect({ id, result }).toEqual({ id, result: expect.stringContaining(values[name]) });
      }
    }
  });
});

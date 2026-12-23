// Next.js routes and the in-app language picker use the same catalog.
// Keep the imports explicit so the client only bundles the translation files.
module.exports = {
  en: { name: 'English', messages: require('./en.json') },
  it: { name: 'Italiano', messages: require('./it.json') },
  de: { name: 'Deutsch', messages: require('./de.json') },
  es: { name: 'Español', messages: require('./es.json') },
  fr: { name: 'Français', messages: require('./fr.json') },
  nl: { name: 'Nederlands', messages: require('./nl.json') },
  ja: { name: '日本語', messages: require('./ja.json') },
};

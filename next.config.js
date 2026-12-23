const locales = require('./src/locales');

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // The updater builds into another folder and swaps it in when it is complete.
  distDir: process.env.NEXT_DIST_DIR || '.next',
  // Pin the file-tracing/workspace root to this directory. The UI is a standalone
  // submodule with its own lock file; without this, Next walks up and finds the
  // parent API's yarn.lock too ("multiple lockfiles" warning) and may pick the
  // wrong root. __dirname keeps the build self-contained with or without the parent.
  outputFileTracingRoot: __dirname,
  // LAN/localhost app: not public, not SEO. Disable next/image optimization so
  // `sharp` is never required at runtime. Logos/flags are tiny static assets.
  // `next build` still needs `sharp` for the blur placeholders of imported
  // PNG/JPG files.
  images: {
    unoptimized: true,
  },
  i18n: {
    locales: Object.keys(locales),
    defaultLocale: 'en'
  },
  async redirects() {
    return [
      {
        source: '/',
        destination: '/overview',
        permanent: true,
      },
    ];
  },
};

module.exports = nextConfig;

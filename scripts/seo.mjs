// scripts/seo.mjs — the public address and each language's page head (used by prerender.mjs and check-seo.mjs).
export const SITE_URL = 'https://mockuplab.luca-leone.ch';

export const HEAD = {
  fr: {
    title: 'MockupLab — mockups 3D gratuits dans ton navigateur',
    description:
      'Mets tes designs en scène sur de vrais appareils et supports print en 3D, puis exporte en 4K, MP4 ou GIF. Gratuit, sans compte, et rien ne quitte ton ordinateur.',
    ogImage: '/og/og-fr.png',
    ogAlt: 'Un ordinateur portable et un téléphone affichant des designs, rendus en 3D par MockupLab',
    locale: 'fr_FR',
  },
  en: {
    title: 'MockupLab — free 3D mockups in your browser',
    description:
      'Stage your designs on real 3D devices and print items, then export in 4K, MP4 or GIF. Free, no account, and nothing ever leaves your computer.',
    ogImage: '/og/og-en.png',
    ogAlt: 'A laptop and a phone showing designs, rendered in 3D by MockupLab',
    locale: 'en_US',
  },
};

export const AUTHOR = {
  name: 'Luca Leone',
  url: 'https://luca-leone.ch',
  sameAs: ['https://www.linkedin.com/in/leone-luca', 'https://github.com/lucaleone15'],
  jobTitle: { fr: 'Étudiant en ingénierie des médias', en: 'Media engineering student' },
};
/** The about page's address in each language (src/shell/route.ts). */
export const ABOUT_PATH = { fr: '/a-propos', en: '/en/about' };
/** The what's-new page's address in each language. */
export const NEWS_PATH = { fr: '/nouveautes', en: '/en/whats-new' };
/** The MCP page's address in each language. */
export const MCP_PATH = { fr: '/mcp', en: '/en/mcp' };
export const REPO = 'https://github.com/lucaleone15/MockupLab';

import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'ئاقىللار مۇنبىرى — ئىزدەن سۈنئىي ئىدراك سۇپىسى',
    short_name: 'ئاقىللار AI',
    description:
      'ئۇيغۇرچە ۋە كۆپ تىللىق سۈنئىي ئىدراك قوراللىرى: مەھسۇلات ماركىسى، رەسىم، تەرجىمە، ئاۋاز ۋە ئەقلىي يېزىقچىلىق.',
    start_url: '/',
    display: 'standalone',
    dir: 'rtl',
    lang: 'ug',
    background_color: '#030712',
    theme_color: '#10b981',
    icons: [
      {
        src: '/logo.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
    ],
  };
}

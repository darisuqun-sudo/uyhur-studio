import type { Metadata, Viewport } from 'next';
import './globals.css';
import { SettingsProvider } from '../context/SettingsContext';
import { AuthProvider } from '../context/AuthContext';
import { Navbar } from '../components/Navbar';
import { Sidebar } from '../components/Sidebar';
import { Footer } from '../components/Footer';
import { AuthModal } from '../components/AuthModal';
import { PwaRegister } from '../components/PwaRegister';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || 'https://uyhur-studio.vercel.app';

const themeInitScript = `
(function(){
  try {
    var root = document.documentElement;
    var theme = localStorage.getItem('app_theme');
    if (theme === 'light') {
      root.classList.remove('dark');
    } else {
      root.classList.add('dark');
    }
    var lang = localStorage.getItem('app_language');
    if (lang === 'ug' || lang === 'en' || lang === 'ar' || lang === 'tr') {
      root.lang = lang;
      root.dir = (lang === 'ug' || lang === 'ar') ? 'rtl' : 'ltr';
    }
  } catch (e) {}
})();
`;

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#020617' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'ئاقىللار مۇنبىرى — ئىزدەن سۈنئىي ئىدراك سۇپىسى',
    template: '%s | ئاقىللار مۇنبىرى (Izden AI)',
  },
  description:
    'ئاقىللار مۇنبىرى (ئىزدەن سۈنئىي ئىدراك سۇپىسى) — ئۇيغۇرچە ۋە كۆپ تىللىق ئەقلىي ئىقتىدارلار: كەسپىي تەرجىمە، سۈپەتلىك رەسىم ئىجادىيىتى، ئاۋاز ئوقۇش (TTS)، سۆزدىن تېكىستكە (STT)، ھۆججەت تونۇش (OCR) ۋە ئەقلىي يېزىقچىلىق.',
  keywords: [
    'ئاقىللار مۇنبىرى',
    'ئىزدەن',
    'ئىزدەن سۈنئىي ئىدراك',
    'Aqillar Munbiri',
    'Izden AI',
    'ئۇيغۇرچە سۈنئىي ئىدراك',
    'Uyghur AI',
    'OpenRouter',
    'Google Gemini',
    'AI Translation',
    'Uyghur OCR',
    'Text to Speech',
  ],
  authors: [{ name: 'ئاقىللار مۇنبىرى ئەترىتى' }],
  creator: 'ئاقىللار مۇنبىرى',
  icons: {
    icon: '/logo.png',
    apple: '/logo.png',
  },
  openGraph: {
    title: 'ئاقىللار مۇنبىرى — ئىزدەن سۈنئىي ئىدراك سۇپىسى',
    description:
      'OpenRouter ۋە Google Gemini مودېللىرى بىرلەشتۈرۈلگەن كەسپىي ئۇيغۇرچە ۋە كۆپ تىللىق ئەقلىي ئىقتىدار مۇنبىرى.',
    url: siteUrl,
    siteName: 'ئاقىللار مۇنبىرى',
    locale: 'ug_CN',
    type: 'website',
    images: [{ url: '/logo.png', width: 512, height: 512, alt: 'ئاقىللار مۇنبىرى لوگوسى' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ئاقىللار مۇنبىرى — ئىزدەن سۈنئىي ئىدراك سۇپىسى',
    description:
      'OpenRouter ۋە Google Gemini مودېللىرى بىرلەشتۈرۈلگەن كەسپىي ئۇيغۇرچە ۋە كۆپ تىللىق ئەقلىي ئىقتىدار مۇنبىرى.',
    images: ['/logo.png'],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ug" dir="rtl" className="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="bg-slate-50 dark:bg-[#030712] studio-grid-bg text-slate-900 dark:text-slate-100 min-h-screen antialiased selection:bg-blue-500/20 selection:text-blue-500 font-uyghur font-ekran flex flex-col relative overflow-x-hidden">
        {/* Ambient Studio Aurora Backdrop */}
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          <div className="absolute -top-40 right-1/4 w-[520px] h-[520px] rounded-full bg-blue-600/10 dark:bg-blue-600/[0.08] blur-[130px]" />
          <div className="absolute top-1/3 -left-32 w-[460px] h-[460px] rounded-full bg-indigo-600/10 dark:bg-indigo-600/[0.07] blur-[130px]" />
          <div className="absolute -bottom-48 left-1/3 w-[500px] h-[500px] rounded-full bg-purple-600/10 dark:bg-purple-600/[0.06] blur-[140px]" />
        </div>
        <AuthProvider>
          <SettingsProvider>
            <Navbar />
            <div className="relative z-10 flex flex-col md:flex-row flex-1 w-full">
              <Sidebar />
              <div className="flex-1 flex flex-col min-w-0">
                <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 flex flex-col [overflow-wrap:anywhere]">
                  {children}
                </main>
                <Footer />
              </div>
            </div>
            <AuthModal />
            <PwaRegister />
          </SettingsProvider>
        </AuthProvider>
      </body>
    </html>
  );
}

import type { Metadata, Viewport } from 'next';
import './globals.css';
import { SettingsProvider } from '../context/SettingsContext';
import { AuthProvider } from '../context/AuthContext';
import { Navbar } from '../components/Navbar';
import { Sidebar } from '../components/Sidebar';
import { Footer } from '../components/Footer';
import { FloatingChatbot } from '../components/FloatingChatbot';
import { AuthModal } from '../components/AuthModal';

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
  metadataBase: new URL('https://uyhur-studio.vercel.app'),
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
    'Gemini 3.8 Flash',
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
      'OpenRouter ۋە Google Gemini 3.8 Flash بىرلەشتۈرۈلگەن كەسپىي ئۇيغۇرچە ۋە كۆپ تىللىق ئەقلىي ئىقتىدار مۇنبىرى.',
    url: 'https://uyhur-studio.vercel.app',
    siteName: 'ئاقىللار مۇنبىرى',
    locale: 'ug_CN',
    type: 'website',
    images: [{ url: '/logo.png', width: 512, height: 512, alt: 'ئاقىللار مۇنبىرى لوگوسى' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ئاقىللار مۇنبىرى — ئىزدەن سۈنئىي ئىدراك سۇپىسى',
    description:
      'OpenRouter ۋە Google Gemini 3.8 Flash بىرلەشتۈرۈلگەن كەسپىي ئۇيغۇرچە ۋە كۆپ تىللىق ئەقلىي ئىقتىدار مۇنبىرى.',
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
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var origDefine=window.customElements&&window.customElements.define;if(origDefine){window.customElements.define=function(name,ctor,opts){if(typeof name==='string'&&name.indexOf('vercel')!==-1){return;}return origDefine.call(this,name,ctor,opts);};}var cleanVercelToolbar=function(){var els=document.querySelectorAll('vercel-live-feedback,#vercel-live-feedback,[data-vercel-toolbar],script[src*="vercel.live"],iframe[src*="vercel.live"]');for(var i=0;i<els.length;i++){if(els[i]&&els[i].parentNode){els[i].parentNode.removeChild(els[i]);}}};cleanVercelToolbar();if(typeof MutationObserver!=='undefined'){var obs=new MutationObserver(cleanVercelToolbar);obs.observe(document.documentElement,{childList:true,subtree:true});}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="bg-slate-50 dark:bg-[#030712] text-slate-900 dark:text-slate-100 min-h-screen antialiased selection:bg-blue-500/20 selection:text-blue-500 font-uyghur font-ekran flex flex-col relative overflow-x-hidden">
        {/* Ambient Studio Aurora Backdrop */}
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          <div className="absolute -top-40 right-1/4 w-[520px] h-[520px] rounded-full bg-blue-600/10 dark:bg-blue-600/[0.08] blur-[130px]" />
          <div className="absolute top-1/3 -left-32 w-[460px] h-[460px] rounded-full bg-indigo-600/10 dark:bg-indigo-600/[0.07] blur-[130px]" />
          <div className="absolute -bottom-48 left-1/3 w-[500px] h-[500px] rounded-full bg-purple-600/10 dark:bg-purple-600/[0.06] blur-[140px]" />
        </div>
        <SettingsProvider>
          <AuthProvider>
            <Navbar />
            <div className="relative z-10 flex flex-col md:flex-row flex-1 w-full">
              <Sidebar />
              <div className="flex-1 flex flex-col min-w-0">
                <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex flex-col">
                  {children}
                </main>
                <Footer />
              </div>
            </div>
            <FloatingChatbot />
            <AuthModal />
          </AuthProvider>
        </SettingsProvider>
      </body>
    </html>
  );
}

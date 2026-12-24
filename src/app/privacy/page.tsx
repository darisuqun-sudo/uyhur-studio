'use client';

import { useSettings } from '@/context/SettingsContext';

const copy = {
  ug: {
    title: 'مەخپىيەتلىك ۋە سانلىق مەلۇمات',
    sections: [
      ['بۇ توركۆرگۈچتە ساقلىنىدىغان ئۇچۇرلار', 'تەڭشەكلىرىڭىز، ئۆزىڭىز ساقلىغان API ئاچقۇچلىرى ۋە نەتىجە تارىخى بۇ توركۆرگۈچتە ساقلىنىدۇ. تارىخنى «تارىخ» بېتىدىن ئۆچۈرەلەيسىز ياكى JSON قىلىپ چۈشۈرەلەيسىز. ئورتاق كومپيۇتېردا ئىشلىتىپ بولغاندىن كېيىن ساقلىغان ئاچقۇچلىرىڭىزنى «تەڭشەك» بېتىدىن تازىلاڭ.'],
      ['سىرتقى مۇلازىمەتلەر', 'قورالنى ئىشلىتىشتە كىرگۈزگەن تېكىست، سۈرەت ياكى ئاۋاز تاللانغان ئىقتىدارغا قاراپ Google Gemini، OpenRouter ياكى Pollinations قا ئەۋەتىلىدۇ. ئەزا ھېساباتىنى Supabase باشقۇرىدۇ.'],
      ['مۇلازىمېتىر خاتىرىسى', 'ساندان تەڭشەلگەندە، مۇۋەپپەقىيەتلىك مەشغۇلاتنىڭ تۈرى، مودېلى، تەمىنلىگۈچىسى ۋە ۋاقتى خاتىرىلىنىدۇ. بۇ مەشغۇلات خاتىرىسىگە سىز كىرگۈزگەن مەزمۇن ۋە ھاسىللانغان نەتىجە يېزىلمايدۇ.'],
    ],
  },
  en: {
    title: 'Privacy and data',
    sections: [
      ['What this browser stores', 'Preferences, personal API keys you save, and your generation history are stored in this browser. You can delete or export history from the History page. On a shared computer, clear saved keys from Settings after use.'],
      ['External services', 'Depending on the tool and model you use, your text, images, or audio are sent to Google Gemini, OpenRouter, or Pollinations for processing. Supabase handles member accounts.'],
      ['Server activity', 'When the database is configured, successful requests record the tool, model, provider, and time. The activity log excludes your input and generated content.'],
    ],
  },
  ar: {
    title: 'الخصوصية والبيانات',
    sections: [
      ['ما يحفظه المتصفح', 'يحفظ هذا المتصفح إعداداتك ومفاتيح API الشخصية التي تحفظها وسجل النتائج. يمكنك حذف السجل أو تصديره من صفحة السجل. امسح المفاتيح المحفوظة من الإعدادات بعد استخدام جهاز مشترك.'],
      ['الخدمات الخارجية', 'تُرسل النصوص أو الصور أو التسجيلات التي تقدمها إلى Google Gemini أو OpenRouter أو Pollinations حسب الأداة والنموذج. تتولى Supabase إدارة حسابات الأعضاء.'],
      ['سجل الخادم', 'عند تهيئة قاعدة البيانات، يُسجل نوع الأداة والنموذج والمزوّد ووقت الطلب الناجح. لا يضم هذا السجل مدخلاتك أو النتائج المُنشأة.'],
    ],
  },
  tr: {
    title: 'Gizlilik ve veriler',
    sections: [
      ['Tarayıcıda saklanan veriler', 'Tercihleriniz, kaydettiğiniz kişisel API anahtarları ve üretim geçmişiniz bu tarayıcıda saklanır. Geçmiş sayfasından kayıtları silebilir veya dışa aktarabilirsiniz. Ortak bir bilgisayar kullanıyorsanız kayıtlı anahtarları Ayarlar bölümünden temizleyin.'],
      ['Harici hizmetler', 'Metin, görsel veya ses girdileriniz araca ve modele göre Google Gemini, OpenRouter veya Pollinations hizmetine gönderilir. Üye hesaplarını Supabase yönetir.'],
      ['Sunucu kayıtları', 'Veritabanı yapılandırıldığında başarılı isteğin aracı, modeli, sağlayıcısı ve zamanı kaydedilir. Girdileriniz ve üretilen içerik işlem kaydına yazılmaz.'],
    ],
  },
};

export default function PrivacyPage() {
  const { language } = useSettings();
  const { title, sections } = copy[language];
  return (
    <article className="mx-auto w-full max-w-2xl space-y-5">
      <h1 className="text-2xl font-bold">{title}</h1>
      {sections.map(([heading, text]) => (
        <section key={heading} className="space-y-2 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-semibold">{heading}</h2>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{text}</p>
        </section>
      ))}
    </article>
  );
}

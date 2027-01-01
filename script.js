// CODEV Site Controller — Intro, Navbar, Site-Wide Theme (Dark/Light), Site-Wide Language (EN/AR), and Filters

(function () {
  const THEME_KEY = 'codev_theme';
  const LANG_KEY = 'codev_lang';

  const SITE_STRINGS = {
    en: {
      navHome: 'Home',
      navProducts: 'Products',
      navServices: 'Services',
      navNetwork: 'Network',
      navAbout: 'About',
      navStartProject: 'Start a Project',
      navBackToStudio: 'Back to Studio',
      langSwitchLabel: 'عربي',
      themeToggleDark: 'Switch to Light Mode',
      themeToggleLight: 'Switch to Dark Mode',

      heroBadge: 'CODEV STUDIO • WEB APPS & DIGITAL TOOLS',
      heroTitleBefore: 'Building Fast & ',
      heroTitleHighlight: 'Modern',
      heroTitleAfter: 'Digital Products',
      heroDesc:
        'Codev is an independent software studio creating interactive web apps, privacy-first browser utilities, and clean frontend experiences built for speed and everyday usability.',
      heroExploreProducts: 'Explore Products',
      heroAboutCodev: 'About Codev →',
      hgTooltipTitle: 'Hamza Gamal (HG) — Founder & CEO',
      hgTooltipDesc:
        'My personal portfolio showcasing frontend engineering, projects & services.',
      ctaStoryTitle: 'Want to Learn Our Story?',
      ctaStoryDesc:
        'Discover the vision behind Codev, our product principles, and the roadmap from solo web tools to a full digital studio.',
      ctaStoryBtn: 'Read About Codev →',

      statProductsNum: '4+',
      statProductsLabel: 'Live Web Products',
      statFastNum: '100%',
      statFastLabel: 'Browser-Ready & Fast',
      statOfflineNum: '24/7',
      statOfflineLabel: 'Offline-First Architecture',

      productsTitle: 'Our Products',
      productsSub: 'Real web applications crafted under the Codev ecosystem.',
      filterAll: 'All',
      filterProductivity: 'Productivity',
      filterUtilities: 'Utilities',
      prodTableTitle: 'Codev Grid',
      prodTableDesc:
        'Smart interactive data grids with Excel-compatible formulas (fx), multi-cell selection, custom formatting, CSV/JSON export, and real-time cloud sync.',
      prodTableCta: 'Launch Codev Grid →',
      prodNoteTitle: 'Codev Note',
      prodNoteDesc:
        'Modern notes workspace with Rich Markdown, Chat Mode, Media Library, Categories, Password Lock, and real-time cloud sync across all your devices.',
      prodNoteCta: 'Launch Codev Note →',
      prodQuranTitle: 'Codev Quran',
      prodQuranDesc:
        'Serene Holy Quran platform for reading and listening with bookmarks, custom sleep audio playlists, search, and synced preferences.',
      prodQuranCta: 'Open Codev Quran →',
      prodSaveTitle: 'CodevSave',
      prodSaveDesc:
        'Clean, ad-free media saver & personal cloud library for downloading HD videos, reels, music (MP3), and cover artwork cleanly across devices.',
      prodSaveCta: 'Launch CodevSave →',
      installApp: 'Install App',
      showcaseBadge: 'INTERACTIVE PRODUCT REEL',
      showcaseTitle: 'See CODEV Apps in Action',
      showcaseLaunchCta: 'Open App ↗',

      servicesTitle: 'What Codev Builds',
      servicesSub: 'Focused engineering from concept to deployment.',
      svcFrontendTitle: 'Frontend Engineering',
      svcFrontendDesc:
        'Pixel-accurate, responsive interfaces built with clean semantic HTML, modern CSS, and vanilla JavaScript.',
      svcAppsTitle: 'Interactive Web Apps',
      svcAppsDesc:
        'Fast browser-based tools with local persistence, export pipelines, and smooth real-time interactions.',
      svcUiTitle: 'UI & Brand Systems',
      svcUiDesc:
        'Consistent dark/light visual languages, custom logos, and cohesive design systems tailored to each product.',

      networkTitle: 'CODEV Network',
      networkSub:
        'Meet the people behind CODEV — our official team and trusted independent collaborators.',
      filterOfficial: 'Official CODEV Team',
      filterCollaborators: 'Independent Collaborators',
      roleOfficial: 'Official CODEV Team',
      roleCollaborator: 'Independent Collaborator',
      founderCardName: 'Hamza Gamal (HG)',
      founderCardSpecialty: 'Founder & Frontend Developer',
      founderCardBio:
        'Founder of CODEV Studio. Product builder & frontend engineer crafting fast, privacy-first browser utilities and clean web experiences.',
      portfolioLink: 'Portfolio',
      githubLink: 'GitHub',
      contactBtn: 'Contact',
      joinCardTitle: 'Join CODEV Network',
      joinCardSub: 'Apply to collaborate or join the network',

      founderBadge: 'FOUNDER & PERSONAL PORTFOLIO',
      founderSpotlightTitle: 'Hamza Gamal (HG)',
      founderSpotlightRole: 'Founder of CODEV Studio • Frontend Developer & Product Builder',
      founderSpotlightDesc:
        'Explore the personal portfolio of Hamza Gamal — showcasing frontend engineering craft, interactive web tools, technical skills, and freelance services behind CODEV.',
      founderPortfolioCta: 'Visit HG Portfolio ↗',
      founderGithubCta: 'GitHub Profile',
      founderAboutCta: 'About CODEV →',

      footerCopy: '© 2026 CODEV Studio — Founded by Hamza Gamal (HG).',
      footerPortfolio: 'HG Portfolio',
      footerAdmin: 'Admin',

      aboutBadge: 'ABOUT CODEV • STUDIO & VISION',
      aboutTitleBefore: 'Code Meets ',
      aboutTitleHighlight: 'Vision',
      aboutDesc:
        'Codev (Coder + Developer) is a digital product studio founded by Hamza Gamal (HG), dedicated to building practical, fast, and thoughtfully designed tools that run effortlessly in any browser.',
      aboutExploreApps: 'Explore Our Apps',
      aboutFounderPortfolio: 'Founder Portfolio (HG)',
      aboutPrinciplesTitle: 'Our Core Principles',
      aboutPrinciplesSub: 'How every Codev product is designed and built.',
      aboutP1Title: 'Purpose Over Hype',
      aboutP1Desc:
        'Every tool we ship solves a real everyday problem—organizing tables, capturing private notes, or reading cleanly.',
      aboutP2Title: 'Privacy & Speed',
      aboutP2Desc:
        'Instant load times, offline-first storage where possible, and zero unnecessary friction for users.',
      aboutP3Title: 'Crafted UI',
      aboutP3Desc:
        'Clean typography, balanced dark/light aesthetics, and responsive layouts across desktop and mobile.',
      aboutFounderTitle: 'Founded by Hamza Gamal (HG)',
      aboutFounderDesc:
        'Frontend Developer & Product Builder. Codev brings together all apps, experiments, and future software products under one unified roof.',
      aboutBackHome: '← Back to Codev Home',

      applyModalTitle: 'Apply to Join CODEV Network',
      applyModalSub:
        'Submit your profile for review. Applications are not published automatically and do not grant official employee status.',
      fieldFullName: 'Full Name',
      fieldEmail: 'Email Address (Private)',
      fieldEmailHint: 'Kept strictly private — never displayed publicly on the website.',
      fieldSpecialty: 'Specialty / Role',
      fieldPhoto: 'Personal Photo (Optional)',
      fieldPhotoUpload: 'Upload Photo',
      fieldPhotoRemove: 'Remove Photo',
      fieldPhotoOrUrl: 'Or paste an HTTPS image URL',
      fieldPhotoHint: 'Optional. JPG, PNG, or WebP up to 5 MB (auto-optimized).',
      fieldSkills: 'Skills & Experience (Optional)',
      fieldSkillsPlaceholder: 'e.g. React, TypeScript, UI/UX, Node.js',
      fieldSkillsHint: 'Separate skills with commas (up to 15).',
      fieldBio: 'Short Bio (Optional)',
      fieldBioPlaceholder: 'Tell us briefly about your work and focus areas...',
      fieldPortfolio: 'Portfolio URL (Optional)',
      fieldGithub: 'GitHub URL (Optional)',
      fieldLinkedin: 'LinkedIn URL (Optional)',
      submitApplication: 'Submit Application',
      cancelBtn: 'Cancel',
      closeBtn: 'Close',
      applySuccessTitle: 'Application Received — Under Review',
      applySuccessBody:
        'Thank you for applying to CODEV Network. Your application is now pending review by the CODEV administration team. Your profile will not appear on the website until reviewed and approved.',
      applySuccessNote:
        'Note: Submitting an application does not make you an official CODEV employee.',
      applyAnotherBtn: 'Done',
      contactModalTitle: 'Contact Member',
      contactModalPrivacy:
        'Messages are routed securely through CODEV without exposing personal email addresses.',
      contactSenderName: 'Your Name',
      contactSenderEmail: 'Your Email',
      contactMessage: 'Message',
      contactMessagePlaceholder: 'Share project details, timeline, or how you would like to collaborate...',
      sendContactBtn: 'Send Message',
      contactSuccessTitle: 'Message Sent',
      contactSuccessBody:
        'Your contact request has been received by CODEV and will be forwarded to the member.',
      errFirebaseOffline:
        'To submit applications or messages live, configure Firebase in js/firebase-config.js and open the site on GitHub Pages (HTTPS) or localhost.',
    },
    ar: {
      navHome: 'الرئيسية',
      navProducts: 'المنتجات',
      navServices: 'الخدمات',
      navNetwork: 'الشبكة',
      navAbout: 'عن CODEV',
      navStartProject: 'ابدأ مشروعًا',
      navBackToStudio: 'العودة للاستوديو',
      langSwitchLabel: 'EN',
      themeToggleDark: 'التبديل للوضع الفاتح',
      themeToggleLight: 'التبديل للوضع الداكن',

      heroBadge: 'استوديو CODEV • تطبيقات ويب وأدوات رقمية',
      heroTitleBefore: 'نبني منتجات رقمية ',
      heroTitleHighlight: 'حديثة',
      heroTitleAfter: 'وسريعة الأداء',
      heroDesc:
        'CODEV هو استوديو برمجيات مستقل يطوّر تطبيقات ويب تفاعلية، وأدوات متصفح تحترم الخصوصية، وواجهات أمامية نظيفة مصممة للسرعة والاستخدام اليومي.',
      heroExploreProducts: 'استكشف المنتجات',
      heroAboutCodev: 'عن CODEV ←',
      hgTooltipTitle: 'حمزة جمال (HG) — المؤسس والمدير التنفيذي',
      hgTooltipDesc:
        'معرض أعمالي الشخصي الذي يضم مشاريعي وخبراتي وخدماتي في تطوير الويب.',
      ctaStoryTitle: 'هل تريد معرفة قصتنا؟',
      ctaStoryDesc:
        'اكتشف الرؤية خلف CODEV، ومبادئنا في بناء المنتجات، ورحلتنا من أدوات ويب فردية إلى استوديو رقمي متكامل.',
      ctaStoryBtn: 'اقرأ عن CODEV ←',

      statProductsNum: '+4',
      statProductsLabel: 'منتجات ويب متاحة الآن',
      statFastNum: '100%',
      statFastLabel: 'جاهزة وسريعة على المتصفح',
      statOfflineNum: '24/7',
      statOfflineLabel: 'أداء فوري في كل الأوقات',

      productsTitle: 'منتجاتنا',
      productsSub: 'تطبيقات ويب حقيقية تم بناؤها ضمن منظومة CODEV.',
      filterAll: 'الكل',
      filterProductivity: 'الإنتاجية',
      filterUtilities: 'الأدوات',
      prodTableTitle: 'Codev Grid',
      prodTableDesc:
        'جداول ذكية تفاعلية تدعم معادلات Excel (fx) وتحديد عدة خلايا مع التخصيص والتصدير (CSV/JSON) والمزامنة السحابية اللحظية بين أجهزتك.',
      prodTableCta: 'تشغيل Codev Grid ←',
      prodNoteTitle: 'Codev Note',
      prodNoteDesc:
        'مساحة ملاحظات حديثة تدعم تنسيق النصوص ووضع الدردشة ومكتبة الوسائط والتصنيفات والقفل والمزامنة اللحظية عبر كل أجهزتك.',
      prodNoteCta: 'تشغيل Codev Note ←',
      prodQuranTitle: 'Codev Quran',
      prodQuranDesc:
        'منصة متكاملة للقرآن الكريم قراءة واستماعًا مع العلامات المرجعية وقوائم التشغيل الليلية والبحث السريع والمزامنة السحابية.',
      prodQuranCta: 'فتح Codev Quran ←',
      prodSaveTitle: 'CodevSave',
      prodSaveDesc:
        'منصة نظيفة وخالية من الإعلانات لحفظ وتحميل الفيديوهات والريلز والصوتيات والصور بجودة عالية ومزامنتها عبر أجهزتك.',
      prodSaveCta: 'تشغيل CodevSave ←',
      installApp: 'تثبيت التطبيق',
      showcaseBadge: 'عرض تفاعلي للمنتجات',
      showcaseTitle: 'شاهد تطبيقات CODEV أثناء العمل',
      showcaseLaunchCta: 'فتح التطبيق ↗',

      servicesTitle: 'ما الذي نبنيه في CODEV',
      servicesSub: 'هندسة متقنة من الفكرة حتى الإطلاق.',
      svcFrontendTitle: 'هندسة الواجهات الأمامية',
      svcFrontendDesc:
        'واجهات دقيقة ومتجاوبة مبنية بـ HTML منظم وCSS حديث وJavaScript نقي بأعلى أداء.',
      svcAppsTitle: 'تطبيقات ويب تفاعلية',
      svcAppsDesc:
        'أدوات سريعة تعمل داخل المتصفح مع تخزين محلي وتصدير للملفات وتجربة تفاعل سلسة.',
      svcUiTitle: 'أنظمة الواجهات والهوية',
      svcUiDesc:
        'لغات بصرية متناسقة للوضعين الداكن والفاتح وشعارات مخصصة وأنظمة تصميم لكل منتج.',

      networkTitle: 'CODEV Network',
      networkSub:
        'تعرّف على فريق CODEV الرسمي والمتعاونين المستقلين معنا، أو قدّم للانضمام إلى الشبكة.',
      filterOfficial: 'فريق CODEV الرسمي',
      filterCollaborators: 'متعاونون مستقلون',
      roleOfficial: 'فريق CODEV الرسمي',
      roleCollaborator: 'متعاون مستقل',
      founderCardName: 'حمزة جمال (HG)',
      founderCardSpecialty: 'المؤسس ومطور واجهات أمامية',
      founderCardBio:
        'مؤسس استوديو CODEV، مطور واجهات أمامية وصانع منتجات رقمية تركز على السرعة والخصوصية وتجربة الاستخدام المتقنة.',
      portfolioLink: 'معرض الأعمال',
      githubLink: 'GitHub',
      contactBtn: 'تواصل',
      joinCardTitle: 'انضم إلى CODEV Network',
      joinCardSub: 'قدّم طلبك للتعاون أو الانضمام إلى الشبكة',

      founderBadge: 'المؤسس ومعرض الأعمال الشخصي',
      founderSpotlightTitle: 'حمزة جمال (HG)',
      founderSpotlightRole: 'مؤسس استوديو CODEV • مطور واجهات أمامية وصانع منتجات',
      founderSpotlightDesc:
        'تصفّح المعرض الشخصي للمؤسس حمزة جمال (HG Portfolio) لاستعراض أعماله في هندسة الواجهات الأمامية، ومهاراته التقنية، وخدماته البرمجية خلف استوديو CODEV.',
      founderPortfolioCta: 'زيارة HG Portfolio ↗',
      founderGithubCta: 'حساب GitHub',
      founderAboutCta: 'قصة CODEV ←',

      footerCopy: '© 2026 استوديو CODEV — تأسيس حمزة جمال (HG).',
      footerPortfolio: 'HG Portfolio',
      footerAdmin: 'لوحة الإدارة',

      aboutBadge: 'عن CODEV • الاستوديو والرؤية',
      aboutTitleBefore: 'حيث يلتقي الكود ',
      aboutTitleHighlight: 'بالرؤية',
      aboutDesc:
        'CODEV هو استوديو منتجات رقمية أسسه حمزة جمال (HG)، مخصص لبناء أدوات عملية وسريعة ومصممة بعناية لتعمل بسلاسة على أي متصفح.',
      aboutExploreApps: 'استكشف تطبيقاتنا',
      aboutFounderPortfolio: 'معرض أعمال المؤسس (HG)',
      aboutPrinciplesTitle: 'مبادئنا الأساسية',
      aboutPrinciplesSub: 'كيف يتم تصميم وبناء كل منتج في CODEV.',
      aboutP1Title: 'الهدف قبل الضجيج',
      aboutP1Desc:
        'كل أداة نطلقها تحل مشكلة يومية حقيقية — تنظيم الجداول، تدوين الملاحظات بخصوصية، أو القراءة بوضوح.',
      aboutP2Title: 'الخصوصية والسرعة',
      aboutP2Desc:
        'تحميل فوري وتخزين محلي يعمل دون إنترنت قدر الإمكان وبدون أي تعقيد غير ضروري.',
      aboutP3Title: 'واجهات متقنة',
      aboutP3Desc:
        'خطوط واضحة، وتصميم متوازن للوضعين الداكن والفاتح، وتجاوب كامل على الكمبيوتر والموبايل.',
      aboutFounderTitle: 'تأسيس حمزة جمال (HG)',
      aboutFounderDesc:
        'مطور واجهات أمامية وصانع منتجات رقمية. يجمع CODEV كل التطبيقات والتجارب والمنتجات المستقبلية تحت مظلة واحدة.',
      aboutBackHome: 'العودة إلى الرئيسية ←',

      applyModalTitle: 'التقديم للانضمام إلى CODEV Network',
      applyModalSub:
        'أرسل بياناتك للمراجعة. لن يُنشر ملفك تلقائيًا على الموقع، وتقديم الطلب لا يعني التوظيف الرسمي في الشركة.',
      fieldFullName: 'الاسم الكامل',
      fieldEmail: 'البريد الإلكتروني (خاص)',
      fieldEmailHint: 'محفوظ بسرية تامة ولن يظهر للعامة على الموقع.',
      fieldSpecialty: 'التخصص أو المجال',
      fieldPhoto: 'صورة شخصية (اختيارية)',
      fieldPhotoUpload: 'رفع صورة',
      fieldPhotoRemove: 'إزالة الصورة',
      fieldPhotoOrUrl: 'أو لصق رابط صورة بصيغة HTTPS',
      fieldPhotoHint: 'اختيارية. JPG أو PNG أو WebP بحد أقصى 5 ميجابايت.',
      fieldSkills: 'المهارات والخبرات (اختيارية)',
      fieldSkillsPlaceholder: 'مثال: React, TypeScript, UI/UX, Node.js',
      fieldSkillsHint: 'افصل بين المهارات بفاصلة (حتى 15 مهارة).',
      fieldBio: 'نبذة قصيرة عنك (اختيارية)',
      fieldBioPlaceholder: 'اكتب نبذة مختصرة عن خبرتك ومجال عملك...',
      fieldPortfolio: 'رابط معرض الأعمال (اختياري)',
      fieldGithub: 'رابط GitHub (اختياري)',
      fieldLinkedin: 'رابط LinkedIn (اختياري)',
      submitApplication: 'إرسال الطلب',
      cancelBtn: 'إلغاء',
      closeBtn: 'إغلاق',
      applySuccessTitle: 'تم استلام طلبك — قيد المراجعة',
      applySuccessBody:
        'شكرًا لتقديمك في CODEV Network. طلبك الآن قيد المراجعة من إدارة CODEV، ولن تتم إضافتك إلى قائمة الأعضاء على الموقع إلا بعد المراجعة والموافقة.',
      applySuccessNote:
        'ملاحظة: تقديم الطلب أو التعاون المستقل لا يعني أنك موظف رسمي في CODEV.',
      applyAnotherBtn: 'تم',
      contactModalTitle: 'التواصل مع العضو',
      contactModalPrivacy:
        'تُرسل الرسالة بشكل آمن عبر إدارة CODEV دون كشف البريد الإلكتروني الشخصي للعضو.',
      contactSenderName: 'اسمك',
      contactSenderEmail: 'بريدك الإلكتروني',
      contactMessage: 'رسالتك',
      contactMessagePlaceholder: 'اكتب تفاصيل المشروع أو طريقة التعاون المطلوبة...',
      sendContactBtn: 'إرسال الرسالة',
      contactSuccessTitle: 'تم إرسال رسالتك بنجاح',
      contactSuccessBody:
        'استلمت إدارة CODEV طلب التواصل الخاص بك وسيتم تحويله إلى العضو المختص.',
      errFirebaseOffline:
        'لإرسال الطلبات أو الرسائل مباشرة، أضف إعدادات Firebase في js/firebase-config.js وافتح الموقع عبر GitHub Pages أو localhost.',
    },
  };

  function getStored(key, fallback, allowed) {
    try {
      const v = localStorage.getItem(key);
      if (allowed.includes(v)) return v;
    } catch {
      // Ignore storage access errors
    }
    return fallback;
  }

  function setStored(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Ignore storage access errors
    }
  }

  let currentTheme = getStored(THEME_KEY, 'dark', ['dark', 'light']);
  let currentLang = getStored(LANG_KEY, 'en', ['en', 'ar']);

  const themeToggleBtn = document.getElementById('siteThemeToggle');
  const langDropdown = document.getElementById('langDropdown');
  const langToggleBtn = document.getElementById('siteLangToggle');
  const langDropdownMenu = document.getElementById('langDropdownMenu');
  const currentLangLabel = document.getElementById('currentLangLabel');

  function setLangMenuOpen(open) {
    if (!langDropdown || !langDropdownMenu || !langToggleBtn) return;
    langDropdown.classList.toggle('open', open);
    langDropdownMenu.hidden = !open;
    langToggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  function applyTheme(theme) {
    currentTheme = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', currentTheme);
    setStored(THEME_KEY, currentTheme);

    if (themeToggleBtn) {
      const dict = SITE_STRINGS[currentLang] || SITE_STRINGS.en;
      const isLight = currentTheme === 'light';
      const label = isLight ? dict.themeToggleLight : dict.themeToggleDark;
      themeToggleBtn.setAttribute('aria-label', label);
      themeToggleBtn.setAttribute('title', label);
    }

    window.dispatchEvent(new CustomEvent('codev:themechange', { detail: { theme: currentTheme } }));
  }

  function applyLanguage(lang) {
    currentLang = lang === 'ar' ? 'ar' : 'en';
    const dir = currentLang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = currentLang;
    document.documentElement.dir = dir;
    setStored(LANG_KEY, currentLang);

    const dict = SITE_STRINGS[currentLang] || SITE_STRINGS.en;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (dict[key] !== undefined) {
        el.textContent = dict[key];
      }
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (dict[key] !== undefined) {
        el.setAttribute('placeholder', dict[key]);
      }
    });

    if (currentLangLabel) {
      currentLangLabel.textContent = currentLang === 'ar' ? 'العربية' : 'English';
    }

    if (langDropdownMenu) {
      langDropdownMenu.querySelectorAll('[data-lang-choice]').forEach((opt) => {
        const isActive = opt.getAttribute('data-lang-choice') === currentLang;
        opt.classList.toggle('active', isActive);
        opt.setAttribute('aria-selected', isActive ? 'true' : 'false');
      });
    }

    // Refresh theme button tooltip in active language
    if (themeToggleBtn) {
      const label = currentTheme === 'light' ? dict.themeToggleLight : dict.themeToggleDark;
      themeToggleBtn.setAttribute('aria-label', label);
      themeToggleBtn.setAttribute('title', label);
    }

    window.dispatchEvent(new CustomEvent('codev:langchange', { detail: { lang: currentLang } }));
  }

  window.CODEV_PREFS = {
    getTheme: () => currentTheme,
    setTheme: applyTheme,
    getLang: () => currentLang,
    setLang: applyLanguage,
  };

  applyTheme(currentTheme);
  applyLanguage(currentLang);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      applyTheme(currentTheme === 'dark' ? 'light' : 'dark');
    });
  }

  if (langToggleBtn && langDropdownMenu) {
    langToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setLangMenuOpen(langDropdownMenu.hidden);
    });

    langDropdownMenu.addEventListener('click', (e) => {
      const opt = e.target.closest('[data-lang-choice]');
      if (!opt) return;
      applyLanguage(opt.getAttribute('data-lang-choice'));
      setLangMenuOpen(false);
    });

    document.addEventListener('click', (e) => {
      if (langDropdown && !langDropdown.contains(e.target)) {
        setLangMenuOpen(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setLangMenuOpen(false);
    });
  }

  // Navbar scroll animation
  const siteNavbar = document.querySelector('.navbar');
  if (siteNavbar) {
    const syncNavScroll = () => siteNavbar.classList.toggle('scrolled', window.scrollY > 24);
    syncNavScroll();
    window.addEventListener('scroll', syncNavScroll, { passive: true });
  }

  // PWA Install App trigger (visible when installable)
  const codevInstallBtn = document.getElementById('codevInstallBtn');
  let deferredInstallPrompt = null;
  const isStandalonePwa = window.matchMedia?.('(display-mode: standalone)')?.matches || window.navigator.standalone === true;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (codevInstallBtn && !isStandalonePwa) codevInstallBtn.hidden = false;
  });
  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    if (codevInstallBtn) codevInstallBtn.hidden = true;
  });
  codevInstallBtn?.addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    try { await deferredInstallPrompt.userChoice; } catch {}
    deferredInstallPrompt = null;
    codevInstallBtn.hidden = true;
  });

  // Pure SVG Path-Morphing Intro: CODEV -> CV -> </> (only visible on first visit)
  const codevIntro = document.getElementById('codevIntro');
  if (codevIntro && codevIntro.style.display !== 'none') {
    setTimeout(() => codevIntro.classList.add('step-cv'), 420);
    setTimeout(() => codevIntro.classList.add('step-morph'), 950);
    setTimeout(() => codevIntro.classList.add('intro-done'), 1850);
  }

  // Interactive CODEV Studio Product Reel Showcase
  (function initProductShowcase() {
    const stage = document.getElementById('showcaseStage');
    const tabs = document.querySelectorAll('#showcaseTabs [data-sc-app]');
    const scenes = document.querySelectorAll('[data-sc-scene]');
    const playBtn = document.getElementById('showcasePlayBtn');
    const progressEl = document.getElementById('showcaseProgressFill');
    const urlEl = document.getElementById('showcaseUrl');
    const captionEl = document.getElementById('showcaseCaption');
    const launchBtn = document.getElementById('showcaseLaunchBtn');
    if (!stage || !tabs.length) return;

    const APPS = ['note', 'grid', 'quran', 'save'];
    const META = {
      note: {
        url: 'hamza-gamal.github.io/note',
        href: 'https://hamza-gamal.github.io/note',
        en: 'Capture formatted notes, voice memos, tables, and media in one fast workspace.',
        ar: 'دوّن ملاحظاتك بالتنسيق الكامل، التسجيلات الصوتية، الجداول، والوسائط في مساحة سريعة ومتزامنة.'
      },
      grid: {
        url: 'hamza-gamal.github.io/table',
        href: 'https://hamza-gamal.github.io/table',
        en: 'Interactive Excel-style grids with live =SUM() formulas and built-in Codev AI Copilot.',
        ar: 'جداول تفاعلية تدعم معادلات Excel الحية مع مساعد Codev AI المدمج لبناء الجداول تلقائيًا.'
      },
      quran: {
        url: 'hamza-gamal.github.io/quran',
        href: 'https://hamza-gamal.github.io/quran',
        en: 'Distraction-free Holy Quran reading & audio listening with focus mode and prayer timer.',
        ar: 'منصة هادئة للقرآن الكريم قراءةً واستماعًا مع وضع التركيز ومؤقت الصلاة القادمة.'
      },
      save: {
        url: 'hamza-gamal.github.io/save',
        href: 'https://hamza-gamal.github.io/save',
        en: 'Clean, ad-free downloader to save HD videos, reels, and MP3 tracks across your devices.',
        ar: 'منصة نظيفة بلا إعلانات لحفظ وتحميل الفيديوهات والريلز والصوتيات بجودة عالية عبر أجهزتك.'
      }
    };

    let activeIdx = 0;
    let playing = true;
    let pct = 0;

    function selectApp(key, resetPct = true) {
      activeIdx = Math.max(0, APPS.indexOf(key));
      stage.dataset.activeApp = key;
      tabs.forEach((b) => b.classList.toggle('active', b.dataset.scApp === key));
      scenes.forEach((s) => s.classList.toggle('active', s.dataset.scScene === key));
      const m = META[key] || META.note;
      if (urlEl) urlEl.textContent = m.url;
      if (captionEl) captionEl.textContent = currentLang === 'ar' ? m.ar : m.en;
      if (launchBtn) launchBtn.href = m.href;
      if (resetPct) { pct = 0; if (progressEl) progressEl.style.width = '0%'; }
    }

    tabs.forEach((b) => b.addEventListener('click', () => selectApp(b.dataset.scApp, true)));
    playBtn?.addEventListener('click', () => {
      playing = !playing;
      playBtn.innerHTML = playing
        ? '<i class="fa-solid fa-pause" aria-hidden="true"></i>'
        : '<i class="fa-solid fa-play" aria-hidden="true"></i>';
    });
    window.addEventListener('codev:langchange', () => selectApp(APPS[activeIdx], false));

    selectApp('note', true);
    setInterval(() => {
      if (!playing) return;
      pct += 2.5;
      if (pct >= 100) {
        selectApp(APPS[(activeIdx + 1) % APPS.length], true);
      } else if (progressEl) {
        progressEl.style.width = `${pct}%`;
      }
    }, 150);
  })();

  // Mobile Menu Toggle
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');

  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      navLinks.classList.toggle('open');
    });
    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => navLinks.classList.remove('open'));
    });
  }

  // Product Category Filter on Home Page (strictly scoped to #products)
  const productFilterBtns = document.querySelectorAll('#products .filter-btn');
  const productCards = document.querySelectorAll('#productsGrid .card');

  productFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      productFilterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      const category = btn.dataset.filter;
      productCards.forEach((card) => {
        if (category === 'all' || card.dataset.category === category) {
          card.style.display = 'flex';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  // Progressive-enhancement fallback for CODEV Network when opened over file:// (where ES modules may be blocked by CORS)
  setTimeout(() => {
    if (window.__CODEV_NETWORK_MODULE_ACTIVE__) return;

    const applyModal = document.getElementById('applyNetworkModal');
    const contactModal = document.getElementById('contactMemberModal');
    const networkGrid = document.getElementById('networkGrid');
    const networkFilterTabs = document.getElementById('networkFilterTabs');

    function openModal(el) {
      if (!el) return;
      el.hidden = false;
      document.body.style.overflow = 'hidden';
    }

    function closeModal(el) {
      if (!el) return;
      el.hidden = true;
      document.body.style.overflow = '';
    }

    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        closeModal(document.getElementById(btn.getAttribute('data-close-modal')));
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (applyModal && !applyModal.hidden) closeModal(applyModal);
        if (contactModal && !contactModal.hidden) closeModal(contactModal);
      }
    });

    if (networkGrid) {
      networkGrid.addEventListener('click', (e) => {
        if (e.target.closest('#openApplyModalBtn')) {
          const alertEl = document.getElementById('applyFormAlert');
          if (alertEl) alertEl.hidden = true;
          openModal(applyModal);
          return;
        }
        const contactBtn = e.target.closest('[data-contact-member]');
        if (contactBtn) {
          const preview = document.getElementById('contactTargetPreview');
          const dict = SITE_STRINGS[currentLang] || SITE_STRINGS.en;
          if (preview) {
            preview.innerHTML =
              '<img src="./logos/hg.png" alt="Hamza Gamal" style="object-fit:contain;padding:5px;background:#12151e;" />' +
              '<div><div style="font-weight:700;font-size:15px;">' +
              dict.founderCardName +
              '</div><div style="color:var(--muted);font-size:13px;">' +
              dict.founderCardSpecialty +
              '</div></div>';
          }
          const alertEl = document.getElementById('contactFormAlert');
          if (alertEl) alertEl.hidden = true;
          openModal(contactModal);
        }
      });
    }

    if (networkFilterTabs && networkGrid) {
      networkFilterTabs.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-network-filter]');
        if (!btn) return;
        const filter = btn.getAttribute('data-network-filter');
        networkFilterTabs.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        networkGrid.querySelectorAll('.member-card').forEach((card) => {
          const type = card.getAttribute('data-member-type');
          card.style.display = filter === 'all' || type === filter ? 'flex' : 'none';
        });
      });
    }

    const applyForm = document.getElementById('applyNetworkForm');
    if (applyForm) {
      applyForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const alertEl = document.getElementById('applyFormAlert');
        if (alertEl) {
          const dict = SITE_STRINGS[currentLang] || SITE_STRINGS.en;
          alertEl.textContent = dict.errFirebaseOffline;
          alertEl.hidden = false;
        }
      });
    }

    const contactForm = document.getElementById('contactMemberForm');
    if (contactForm) {
      contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const alertEl = document.getElementById('contactFormAlert');
        if (alertEl) {
          const dict = SITE_STRINGS[currentLang] || SITE_STRINGS.en;
          alertEl.textContent = dict.errFirebaseOffline;
          alertEl.hidden = false;
        }
      });
    }
  }, 150);
})();

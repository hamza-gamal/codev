// Full-site bilingual dictionary (EN / AR) + real Founder profile metadata for CODEV

const STORAGE_KEY = 'codev_lang';
const THEME_STORAGE_KEY = 'codev_theme';

/**
 * Built-in Official Founder profile (derived strictly from existing CODEV site metadata).
 * No rating is ever invented (rating: null).
 * When Firebase is connected and an admin adds/edits a founder record in Firestore,
 * Firestore takes precedence automatically without duplication.
 */
export const FOUNDER_MEMBER = Object.freeze({
  id: 'codev-founder-hamza-gamal',
  isBuiltinFounder: true,
  fullName: 'Hamza Gamal (HG)',
  fullNameAr: 'حمزة جمال (HG)',
  specialty: 'Founder & Frontend Developer',
  specialtyAr: 'المؤسس ومطور واجهات أمامية',
  memberType: 'official_team',
  photoUrl: './logos/hg.png',
  photoFit: 'contain',
  bio: 'Founder of CODEV Studio. Product builder & frontend engineer crafting fast, privacy-first browser utilities and clean web experiences.',
  bioAr: 'مؤسس استوديو CODEV، مطور واجهات أمامية وصانع منتجات رقمية تركز على السرعة والخصوصية وتجربة الاستخدام المتقنة.',
  skills: ['Frontend Engineering', 'HTML / CSS / JS', 'Web Apps', 'UI/UX', 'PWA'],
  rating: null,
  availability: '',
  portfolioUrl: 'https://hamza-gamal.github.io/',
  githubUrl: 'https://github.com/hamza-gamal',
  linkedinUrl: '',
  isVisible: true,
  displayOrder: 1000,
});

export const TRANSLATIONS = {
  en: {
    // Global Navbar & Preferences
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

    // Home Hero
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

    // Home Stats
    statProductsNum: '3+',
    statProductsLabel: 'Live Web Products',
    statFastNum: '100%',
    statFastLabel: 'Browser-Ready & Fast',
    statOfflineNum: '24/7',
    statOfflineLabel: 'Offline-First Architecture',

    // Home Products Section
    productsTitle: 'Our Products',
    productsSub: 'Real web applications crafted under the Codev ecosystem.',
    filterProductivity: 'Productivity',
    filterUtilities: 'Utilities',
    prodTableTitle: 'Table Hub',
    prodTableDesc:
      'Interactive dynamic tables workspace with multi-table tabs, user sign-in, column resizing, sorting, and export to Excel, CSV, and PDF.',
    prodTableCta: 'Launch Table Hub →',
    prodNoteTitle: 'OfflineNote',
    prodNoteDesc:
      'A private, offline-first notes application that stores your ideas, reminders, and categories locally in your browser with zero sign-up.',
    prodNoteCta: 'Launch OfflineNote →',
    prodQuranTitle: 'Quran Kareem',
    prodQuranDesc:
      'A serene, distraction-free Holy Quran platform for reading and listening with instant surah search and responsive dark design.',
    prodQuranCta: 'Open Quran Kareem →',

    // Home Services Section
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

    // Founder & HG Portfolio Spotlight
    founderBadge: 'FOUNDER & PERSONAL PORTFOLIO',
    founderSpotlightTitle: 'Hamza Gamal (HG)',
    founderSpotlightRole: 'Founder of CODEV Studio • Frontend Developer & Product Builder',
    founderSpotlightDesc:
      'Explore the personal portfolio of Hamza Gamal — showcasing frontend engineering craft, interactive web tools, technical skills, and freelance services behind CODEV.',
    founderPortfolioCta: 'Visit HG Portfolio ↗',
    founderGithubCta: 'GitHub Profile',
    founderAboutCta: 'About CODEV →',

    // Footer
    footerCopy: '© 2026 CODEV Studio — Founded by Hamza Gamal (HG).',
    footerPortfolio: 'HG Portfolio',
    footerAdmin: 'Admin',

    // About Page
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

    // CODEV Network Section
    networkTitle: 'CODEV Network',
    networkSub:
      'Meet the people behind CODEV — our official team and trusted independent collaborators.',
    filterAll: 'All',
    filterOfficial: 'Official CODEV Team',
    filterCollaborators: 'Independent Collaborators',

    // Classifications & Badges
    roleOfficial: 'Official CODEV Team',
    roleCollaborator: 'Independent Collaborator',
    rolePending: 'Pending Applicant',
    availAvailable: 'Available',
    availLimited: 'Limited Availability',
    availUnavailable: 'Unavailable',

    // Member Card
    contactBtn: 'Contact',
    portfolioLink: 'Portfolio',
    githubLink: 'GitHub',
    linkedinLink: 'LinkedIn',
    ratingAria: 'Rating',
    joinCardTitle: 'Join CODEV Network',
    joinCardSub: 'Apply to collaborate or join the network',
    joinBtnAria: 'Apply to join CODEV Network',

    // Public States
    loadingMembers: 'Loading CODEV Network members...',
    emptyMembersTitle: 'No public members listed yet',
    emptyMembersSub:
      'Applications are reviewed carefully by the CODEV team. Click the (+) button to submit your application.',
    emptyFilteredTitle: 'No members in this category yet',
    emptyFilteredSub: 'Try another filter or apply to join CODEV Network.',
    errorLoadTitle: 'Unable to load CODEV Network',
    errorLoadSub: 'Please check your connection and try again.',
    retryBtn: 'Retry',
    unconfiguredTitle: 'Firebase Backend Setup Required',
    unconfiguredSub:
      'To enable live applications and the admin dashboard, add your Firebase project keys in js/firebase-config.js (see FIREBASE_SETUP.md).',
    adminLinkLabel: 'Admin Portal',

    // Apply Modal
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
    requiredMark: 'Required',
    optionalMark: 'Optional',
    submitApplication: 'Submit Application',
    submitting: 'Submitting...',
    cancelBtn: 'Cancel',
    closeBtn: 'Close',
    applySuccessTitle: 'Application Received — Under Review',
    applySuccessBody:
      'Thank you for applying to CODEV Network. Your application is now pending review by the CODEV administration team. Your profile will not appear on the website until reviewed and approved.',
    applySuccessNote:
      'Note: Submitting an application does not make you an official CODEV employee.',
    applyAnotherBtn: 'Done',

    // Contact Modal
    contactModalTitle: 'Contact Member',
    contactModalSubPrefix: 'Send a message regarding',
    contactModalPrivacy:
      'Messages are routed securely through CODEV without exposing personal email addresses.',
    contactSenderName: 'Your Name',
    contactSenderEmail: 'Your Email',
    contactMessage: 'Message',
    contactMessagePlaceholder: 'Share project details, timeline, or how you would like to collaborate...',
    sendContactBtn: 'Send Message',
    sending: 'Sending...',
    contactSuccessTitle: 'Message Sent',
    contactSuccessBody:
      'Your contact request has been received by CODEV and will be forwarded to the member.',

    // Validation Errors
    errNameRequired: 'Full name is required (2–100 characters).',
    errEmailRequired: 'Please enter a valid email address.',
    errSpecialtyRequired: 'Specialty / role is required (2–120 characters).',
    errBioTooLong: 'Bio must be 500 characters or fewer.',
    errUrlInvalid: 'Please enter a valid http:// or https:// URL.',
    errPhotoInvalid: 'Photo must be a JPG, PNG, or WebP image (max 5 MB) or a valid HTTPS URL.',
    errSkillsLimit: 'Please enter at most 15 skills (max 40 characters each).',
    errRatingInvalid: 'Rating must be empty or a number between 1 and 5.',
    errMessageRequired: 'Message is required (10–1500 characters).',
    errFirebaseNotConfigured:
      'Firebase is not configured yet. Add your Firebase project keys in js/firebase-config.js and open the site over HTTPS (GitHub Pages) or localhost.',
    errGenericSubmit: 'Something went wrong. Please try again.',

    // Admin Dashboard
    adminTitle: 'CODEV Admin',
    adminSubtitle: 'Network & Applications Control Panel',
    backToSite: '← Back to Website',
    signOut: 'Sign Out',
    loginTitle: 'Admin Sign In',
    loginSub: 'Authorized CODEV administrators only. No default credentials are stored in this app.',
    loginEmail: 'Admin Email',
    loginPassword: 'Password',
    loginBtn: 'Sign In Securely',
    signingIn: 'Verifying access...',
    loginErrorInvalid: 'Invalid email or password.',
    loginErrorUnauthorized:
      'Access denied. This account is not registered as an authorized CODEV administrator.',
    loginErrorNetwork: 'Network error while signing in. Please try again.',
    loginSetupReminder:
      'Configure js/firebase-config.js and register your Admin UID in Firestore (admins/{uid}). See FIREBASE_SETUP.md.',

    // Admin Stats & Tabs
    statPending: 'Pending Applicants',
    statOfficial: 'Official CODEV Team',
    statCollaborators: 'Independent Collaborators',
    statHidden: 'Hidden Members',
    statContacts: 'New Messages',
    tabApplications: 'Applications',
    tabMembers: 'Members',
    tabContacts: 'Contact Requests',

    // Admin Applications
    appFilterPending: 'Pending',
    appFilterApproved: 'Approved',
    appFilterRejected: 'Rejected',
    appFilterAll: 'All',
    noApplications: 'No applications found in this view.',
    reviewApproveBtn: 'Review & Approve',
    rejectBtn: 'Reject',
    deleteBtn: 'Delete',
    submittedOn: 'Submitted',
    applicantEmailLabel: 'Private Email',
    approveModalTitle: 'Approve Applicant',
    approveModalSub:
      'Choose the exact classification for this person. Do not assign Official CODEV Team unless they are an official team member.',
    classificationLabel: 'Classification (Required)',
    visibilityLabel: 'Show publicly on website',
    availabilityLabel: 'Availability (Optional)',
    availNone: 'Not specified',
    ratingLabel: 'Verified Rating (Optional, 1–5)',
    ratingHint: 'Leave blank if no real rating exists. Never enter fake ratings.',
    adminNoteLabel: 'Internal Admin Note (Optional)',
    confirmApproveBtn: 'Approve & Publish',
    confirmApproveHiddenBtn: 'Approve as Hidden',
    rejectModalTitle: 'Reject Application',
    rejectModalSub: 'This applicant will remain private and will NOT be added to CODEV Network.',
    confirmRejectBtn: 'Confirm Rejection',
    approveSuccess: 'Applicant approved and added to CODEV Network.',
    rejectSuccess: 'Application marked as rejected.',
    deleteSuccess: 'Record deleted permanently.',

    // Admin Members
    addMemberBtn: '+ Add Member',
    searchPlaceholder: 'Search by name, specialty, or skill...',
    memberFilterAll: 'All Members',
    memberFilterVisible: 'Visible',
    memberFilterHidden: 'Hidden',
    noMembersAdmin: 'No members match the current filter.',
    editBtn: 'Edit',
    hideBtn: 'Hide',
    showBtn: 'Show',
    visibleBadge: 'Visible',
    hiddenBadge: 'Hidden',
    editMemberTitle: 'Edit Member',
    addMemberTitle: 'Add Member Directly',
    memberEmailOptional: 'Private Contact Email (Optional — admin only)',
    displayOrderLabel: 'Display Priority (Higher appears first)',
    saveMemberBtn: 'Save Changes',
    memberSaved: 'Member saved successfully.',
    visibilityUpdated: 'Member visibility updated.',
    confirmDeleteMember: 'Are you sure you want to permanently delete this member?',
    confirmDeleteApp: 'Are you sure you want to permanently delete this application?',
    confirmDeleteContact: 'Are you sure you want to delete this contact message?',

    // Admin Contacts
    noContacts: 'No contact requests yet.',
    markHandledBtn: 'Mark Handled',
    reopenBtn: 'Mark New',
    statusNew: 'New',
    statusHandled: 'Handled',
    regardingMember: 'Regarding',
    fromSender: 'From',
    contactUpdated: 'Contact request status updated.',
  },

  ar: {
    // Global Navbar & Preferences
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

    // Home Hero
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

    // Home Stats
    statProductsNum: '3+',
    statProductsLabel: 'منتجات ويب متاحة الآن',
    statFastNum: '100%',
    statFastLabel: 'جاهزة وسريعة على المتصفح',
    statOfflineNum: '24/7',
    statOfflineLabel: 'بنية تعمل دون إنترنت',

    // Home Products Section
    productsTitle: 'منتجاتنا',
    productsSub: 'تطبيقات ويب حقيقية تم بناؤها ضمن منظومة CODEV.',
    filterProductivity: 'الإنتاجية',
    filterUtilities: 'الأدوات',
    prodTableTitle: 'Table Hub',
    prodTableDesc:
      'مساحة جداول ديناميكية تفاعلية تدعم تعدد الجداول وتسجيل الدخول وتغيير عرض الأعمدة والفرز والتصدير إلى Excel وCSV وPDF.',
    prodTableCta: 'تشغيل Table Hub ←',
    prodNoteTitle: 'OfflineNote',
    prodNoteDesc:
      'تطبيق ملاحظات خاص يعمل دون إنترنت ويحفظ أفكارك وتذكيراتك وتصنيفاتك محليًا في متصفحك دون الحاجة لإنشاء حساب.',
    prodNoteCta: 'تشغيل OfflineNote ←',
    prodQuranTitle: 'Quran Kareem',
    prodQuranDesc:
      'منصة هادئة للقرآن الكريم للقراءة والاستماع مع بحث فوري في السور وتصميم مريح متجاوب مع جميع الشاشات.',
    prodQuranCta: 'فتح Quran Kareem ←',

    // Home Services Section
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

    // Founder & HG Portfolio Spotlight
    founderBadge: 'المؤسس ومعرض الأعمال الشخصي',
    founderSpotlightTitle: 'حمزة جمال (HG)',
    founderSpotlightRole: 'مؤسس استوديو CODEV • مطور واجهات أمامية وصانع منتجات',
    founderSpotlightDesc:
      'تصفّح المعرض الشخصي للمؤسس حمزة جمال (HG Portfolio) لاستعراض أعماله في هندسة الواجهات الأمامية، ومهاراته التقنية، وخدماته البرمجية خلف استوديو CODEV.',
    founderPortfolioCta: 'زيارة HG Portfolio ↗',
    founderGithubCta: 'حساب GitHub',
    founderAboutCta: 'قصة CODEV ←',

    // Footer
    footerCopy: '© 2026 استوديو CODEV — تأسيس حمزة جمال (HG).',
    footerPortfolio: 'HG Portfolio',
    footerAdmin: 'لوحة الإدارة',

    // About Page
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

    // CODEV Network Section
    networkTitle: 'CODEV Network',
    networkSub:
      'تعرّف على فريق CODEV الرسمي والمتعاونين المستقلين معنا، أو قدّم للانضمام إلى الشبكة.',
    filterAll: 'الكل',
    filterOfficial: 'فريق CODEV الرسمي',
    filterCollaborators: 'متعاونون مستقلون',

    // Classifications & Badges
    roleOfficial: 'فريق CODEV الرسمي',
    roleCollaborator: 'متعاون مستقل',
    rolePending: 'متقدم قيد المراجعة',
    availAvailable: 'متاح',
    availLimited: 'متاح بشكل محدود',
    availUnavailable: 'غير متاح حاليًا',

    // Member Card
    contactBtn: 'تواصل',
    portfolioLink: 'معرض الأعمال',
    githubLink: 'GitHub',
    linkedinLink: 'LinkedIn',
    ratingAria: 'التقييم',
    joinCardTitle: 'انضم إلى CODEV Network',
    joinCardSub: 'قدّم طلبك للتعاون أو الانضمام إلى الشبكة',
    joinBtnAria: 'التقديم للانضمام إلى CODEV Network',

    // Public States
    loadingMembers: 'جاري تحميل أعضاء CODEV Network...',
    emptyMembersTitle: 'لا يوجد أعضاء منشورون حتى الآن',
    emptyMembersSub:
      'تتم مراجعة جميع الطلبات من إدارة CODEV قبل النشر. اضغط على زر (+) للتقديم والانضمام.',
    emptyFilteredTitle: 'لا يوجد أعضاء ضمن هذا التصنيف حاليًا',
    emptyFilteredSub: 'جرّب تصنيفًا آخر أو قدّم طلبك للانضمام إلى CODEV Network.',
    errorLoadTitle: 'تعذّر تحميل بيانات CODEV Network',
    errorLoadSub: 'يرجى التحقق من الاتصال والمحاولة مرة أخرى.',
    retryBtn: 'إعادة المحاولة',
    unconfiguredTitle: 'يلزم ربط إعدادات Firebase',
    unconfiguredSub:
      'لتفعيل تلقي الطلبات ولوحة التحكم مباشرة، أضف بيانات مشروع Firebase في js/firebase-config.js (راجع FIREBASE_SETUP.md).',
    adminLinkLabel: 'لوحة الإدارة',

    // Apply Modal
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
    requiredMark: 'إجباري',
    optionalMark: 'اختياري',
    submitApplication: 'إرسال الطلب',
    submitting: 'جاري الإرسال...',
    cancelBtn: 'إلغاء',
    closeBtn: 'إغلاق',
    applySuccessTitle: 'تم استلام طلبك — قيد المراجعة',
    applySuccessBody:
      'شكرًا لتقديمك في CODEV Network. طلبك الآن قيد المراجعة من إدارة CODEV، ولن تتم إضافتك إلى قائمة الأعضاء على الموقع إلا بعد المراجعة والموافقة.',
    applySuccessNote:
      'ملاحظة: تقديم الطلب أو التعاون المستقل لا يعني أنك موظف رسمي في CODEV.',
    applyAnotherBtn: 'تم',

    // Contact Modal
    contactModalTitle: 'التواصل مع العضو',
    contactModalSubPrefix: 'إرسال رسالة بخصوص',
    contactModalPrivacy:
      'تُرسل الرسالة بشكل آمن عبر إدارة CODEV دون كشف البريد الإلكتروني الشخصي للعضو.',
    contactSenderName: 'اسمك',
    contactSenderEmail: 'بريدك الإلكتروني',
    contactMessage: 'رسالتك',
    contactMessagePlaceholder: 'اكتب تفاصيل المشروع أو طريقة التعاون المطلوبة...',
    sendContactBtn: 'إرسال الرسالة',
    sending: 'جاري الإرسال...',
    contactSuccessTitle: 'تم إرسال رسالتك بنجاح',
    contactSuccessBody:
      'استلمت إدارة CODEV طلب التواصل الخاص بك وسيتم تحويله إلى العضو المختص.',

    // Validation Errors
    errNameRequired: 'الاسم الكامل إجباري (من 2 إلى 100 حرف).',
    errEmailRequired: 'يرجى إدخال بريد إلكتروني صحيح.',
    errSpecialtyRequired: 'التخصص أو المجال إجباري (من 2 إلى 120 حرف).',
    errBioTooLong: 'النبذة يجب ألا تتجاوز 500 حرف.',
    errUrlInvalid: 'يرجى إدخال رابط صحيح يبدأ بـ http:// أو https://.',
    errPhotoInvalid: 'الصورة يجب أن تكون JPG أو PNG أو WebP (بحد أقصى 5 ميجابايت) أو رابط HTTPS صحيح.',
    errSkillsLimit: 'الحد الأقصى 15 مهارة (40 حرفًا لكل مهارة).',
    errRatingInvalid: 'التقييم يجب أن يكون فارغًا أو رقمًا حقيقيًا بين 1 و 5.',
    errMessageRequired: 'الرسالة إجبارية (من 10 إلى 1500 حرف).',
    errFirebaseNotConfigured:
      'لم يتم ربط Firebase بعد. أضف إعدادات مشروع Firebase في js/firebase-config.js وافتح الموقع عبر GitHub Pages أو localhost.',
    errGenericSubmit: 'حدث خطأ أثناء تنفيذ العملية. يرجى المحاولة مرة أخرى.',

    // Admin Dashboard
    adminTitle: 'إدارة CODEV',
    adminSubtitle: 'لوحة تحكم الأعضاء وطلبات الانضمام',
    backToSite: 'العودة إلى الموقع →',
    signOut: 'تسجيل الخروج',
    loginTitle: 'تسجيل دخول المسؤول',
    loginSub: 'للمسؤولين المصرّح لهم في CODEV فقط. لا توجد بيانات دخول افتراضية في الكود.',
    loginEmail: 'البريد الإلكتروني للمسؤول',
    loginPassword: 'كلمة المرور',
    loginBtn: 'تسجيل الدخول الآمن',
    signingIn: 'جاري التحقق من الصلاحيات...',
    loginErrorInvalid: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
    loginErrorUnauthorized:
      'غير مصرح لك بالدخول. هذا الحساب غير مسجّل كمسؤول في CODEV.',
    loginErrorNetwork: 'تعذر الاتصال بالخادم أثناء تسجيل الدخول. حاول مرة أخرى.',
    loginSetupReminder:
      'أضف إعدادات مشروع Firebase في js/firebase-config.js وسجّل معرّف المسؤول في Firestore ضمن admins/{uid}. راجع FIREBASE_SETUP.md.',

    // Admin Stats & Tabs
    statPending: 'طلبات قيد المراجعة',
    statOfficial: 'فريق CODEV الرسمي',
    statCollaborators: 'متعاونون مستقلون',
    statHidden: 'أعضاء مخفيون',
    statContacts: 'رسائل جديدة',
    tabApplications: 'طلبات الانضمام',
    tabMembers: 'إدارة الأعضاء',
    tabContacts: 'رسائل التواصل',

    // Admin Applications
    appFilterPending: 'قيد المراجعة',
    appFilterApproved: 'مقبول',
    appFilterRejected: 'مرفوض',
    appFilterAll: 'الكل',
    noApplications: 'لا توجد طلبات في هذا العرض حاليًا.',
    reviewApproveBtn: 'مراجعة وقبول',
    rejectBtn: 'رفض',
    deleteBtn: 'حذف',
    submittedOn: 'تاريخ التقديم',
    applicantEmailLabel: 'البريد الإلكتروني الخاص',
    approveModalTitle: 'قبول المتقدم',
    approveModalSub:
      'حدّد التصنيف الدقيق لهذا الشخص. لا تختر «فريق CODEV الرسمي» إلا للأعضاء الرسميين في الشركة.',
    classificationLabel: 'التصنيف (إجباري)',
    visibilityLabel: 'إظهار العضو على الموقع فورًا',
    availabilityLabel: 'حالة التوفر (اختياري)',
    availNone: 'غير محدد',
    ratingLabel: 'تقييم حقيقي (اختياري، من 1 إلى 5)',
    ratingHint: 'اتركه فارغًا إذا لم يوجد تقييم حقيقي. لا تُضف تقييمات وهمية.',
    adminNoteLabel: 'ملاحظة إدارية داخلية (اختياري)',
    confirmApproveBtn: 'قبول ونشر',
    confirmApproveHiddenBtn: 'قبول مع الإخفاء',
    rejectModalTitle: 'رفض الطلب',
    rejectModalSub: 'سيبقى المتقدم في السجل الداخلي ولن تتم إضافته إلى قائمة الأعضاء.',
    confirmRejectBtn: 'تأكيد الرفض',
    approveSuccess: 'تم قبول المتقدم وإضافته إلى CODEV Network بنجاح.',
    rejectSuccess: 'تم رفض الطلب وتحديث حالته.',
    deleteSuccess: 'تم الحذف نهائيًا.',

    // Admin Members
    addMemberBtn: '+ إضافة عضو',
    searchPlaceholder: 'ابحث بالاسم أو التخصص أو المهارة...',
    memberFilterAll: 'جميع الأعضاء',
    memberFilterVisible: 'ظاهر بالموقع',
    memberFilterHidden: 'مخفي',
    noMembersAdmin: 'لا يوجد أعضاء مطابقون للبحث أو الفلتر.',
    editBtn: 'تعديل',
    hideBtn: 'إخفاء',
    showBtn: 'إظهار',
    visibleBadge: 'ظاهر',
    hiddenBadge: 'مخفي',
    editMemberTitle: 'تعديل بيانات العضو',
    addMemberTitle: 'إضافة عضو مباشرة',
    memberEmailOptional: 'البريد الإلكتروني الخاص (اختياري — للإدارة فقط)',
    displayOrderLabel: 'أولوية الظهور (الرقم الأكبر يظهر أولًا)',
    saveMemberBtn: 'حفظ التعديلات',
    memberSaved: 'تم حفظ بيانات العضو بنجاح.',
    visibilityUpdated: 'تم تحديث حالة ظهور العضو.',
    confirmDeleteMember: 'هل أنت متأكد من حذف هذا العضو نهائيًا؟',
    confirmDeleteApp: 'هل أنت متأكد من حذف هذا الطلب نهائيًا؟',
    confirmDeleteContact: 'هل أنت متأكد من حذف رسالة التواصل هذه؟',

    // Admin Contacts
    noContacts: 'لا توجد رسائل تواصل بعد.',
    markHandledBtn: 'تمت المعالجة',
    reopenBtn: 'إعادة كجديدة',
    statusNew: 'جديدة',
    statusHandled: 'تمت المعالجة',
    regardingMember: 'بخصوص العضو',
    fromSender: 'من',
    contactUpdated: 'تم تحديث حالة رسالة التواصل.',
  },
};

export function getSavedLang() {
  try {
    const saved = globalThis.localStorage?.getItem(STORAGE_KEY);
    if (saved === 'ar' || saved === 'en') return saved;
  } catch {
    // Ignore storage access restrictions
  }
  return 'en';
}

export function setSavedLang(lang) {
  const normalized = lang === 'ar' ? 'ar' : 'en';
  try {
    globalThis.localStorage?.setItem(STORAGE_KEY, normalized);
  } catch {
    // Ignore storage access restrictions
  }
  return normalized;
}

export function getSavedTheme() {
  try {
    const saved = globalThis.localStorage?.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore storage access restrictions
  }
  return 'dark';
}

export function setSavedTheme(theme) {
  const normalized = theme === 'light' ? 'light' : 'dark';
  try {
    globalThis.localStorage?.setItem(THEME_STORAGE_KEY, normalized);
  } catch {
    // Ignore storage access restrictions
  }
  return normalized;
}

export function t(lang, key) {
  const dict = TRANSLATIONS[lang] || TRANSLATIONS.en;
  return dict[key] ?? TRANSLATIONS.en[key] ?? key;
}

export function getDir(lang) {
  return lang === 'ar' ? 'rtl' : 'ltr';
}

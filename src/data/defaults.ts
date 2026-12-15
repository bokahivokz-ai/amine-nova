import type { Plan, SiteContent } from '../types';

export const ASSETS = {
  heroCinema: '/src/assets/images/hero_cinema_lounge_1797187675348.jpg',
  devicesShowcase: '/assets/aistudio/images__1__4e91de21.jfif',
  contentCinema: '/assets/aistudio/images__10__e3f3d570.jfif',
  avatar1: '/src/assets/images/avatar_testimonial_1_1797187675818.jpg',
  avatar2: '/src/assets/images/avatar_testimonial_2_1797187676251.jpg',
  avatar3: '/src/assets/images/avatar_testimonial_3_1797187675945.jpg',
  channelsGrid: '/assets/aistudio/20220331_145436_0f392763.jpg',
  ipponPoster: '/assets/aistudio/images__10__e3f3d570.jfif',
  ipponPack: '/assets/aistudio/images_e23e7bd0.jfif',
  ipponBox8k: '/assets/aistudio/images__1__4e91de21.jfif',
} as const;

export interface FeaturedPhotoItem {
  id: string;
  src: string;
  lightBackdrop?: boolean;
  titleFr: string;
  titleEn: string;
  titleAr: string;
  descFr: string;
  descEn: string;
  descAr: string;
}

export const IPPON_FEATURED_PHOTOS: FeaturedPhotoItem[] = [
  {
    id: 'ippon-poster',
    src: '/assets/aistudio/images__10__e3f3d570.jfif',
    titleFr: 'IPPON · L’Abonnement Ultime',
    titleEn: 'IPPON · Ultimate Subscription',
    titleAr: 'IPPON · الاشتراك المتكامل',
    descFr: 'Chaînes en direct, films et séries en qualité UHD / HD sans coupure.',
    descEn: 'Live channels, movies, and series in UHD / HD quality without buffering.',
    descAr: 'قنوات مباشرة وأفلام ومسلسلات بجودة UHD / HD بدون تقطيع.',
  },
  {
    id: 'ippon-pack',
    src: '/assets/aistudio/images_e23e7bd0.jfif',
    lightBackdrop: true,
    titleFr: 'Coffret Premium IPTV IPPON',
    titleEn: 'IPPON Premium IPTV Pack',
    titleAr: 'باقة IPPON Premium IPTV',
    descFr: 'Activation rapide, serveur stable et accès sécurisé 24/7.',
    descEn: 'Fast activation, stable server infrastructure, and 24/7 secure access.',
    descAr: 'تفعيل سريع وخوادم مستقرة ووصول آمن على مدار الساعة.',
  },
  {
    id: 'box-8k',
    src: '/assets/aistudio/images__1__4e91de21.jfif',
    titleFr: 'Box TV 8K & Télécommande',
    titleEn: '8K TV Box & Remote',
    titleAr: 'جهاز TV Box 8K وجهاز التحكم',
    descFr: 'Compatibilité complète Smart TV, Box Android 8K/4K et appareils mobiles.',
    descEn: 'Full compatibility with Smart TV, 8K/4K Android TV Box, and mobile devices.',
    descAr: 'توافق كامل مع التلفاز الذكي وأجهزة Android 8K/4K والهواتف.',
  },
];

export interface CinemaPosterItem {
  id: string;
  src: string;
  titleFr: string;
  titleEn: string;
  titleAr: string;
  metaFr: string;
  metaEn: string;
  metaAr: string;
}

export const CINEMA_POSTERS: CinemaPosterItem[] = [
  {
    id: 'la-fille-dans-les-nuages',
    src: '/assets/aistudio/images__9__3f636056.jfif',
    titleFr: 'La Fille dans les Nuages',
    titleEn: 'The Girl in the Clouds',
    titleAr: 'الفتاة في السحب',
    metaFr: 'Animation · Famille',
    metaEn: 'Animation · Family',
    metaAr: 'رسوم متحركة · عائلي',
  },
  {
    id: 'star-wars-starfighter',
    src: '/assets/aistudio/images__8__c325875b.jfif',
    titleFr: 'Star Wars : Starfighter',
    titleEn: 'Star Wars: Starfighter',
    titleAr: 'حرب النجوم: ستارفايتر',
    metaFr: 'Science-Fiction · 4K HDR',
    metaEn: 'Sci-Fi · 4K HDR',
    metaAr: 'خيال علمي · 4K HDR',
  },
  {
    id: 'lotr-gollum-2027',
    src: '/assets/aistudio/images__7__294ab3bc.jfif',
    titleFr: 'Le Seigneur des Anneaux · Gollum',
    titleEn: 'Lord of the Rings · Gollum',
    titleAr: 'سيد الخواتم · غولوم',
    metaFr: 'Fantastique · 4K HDR',
    metaEn: 'Fantasy · 4K HDR',
    metaAr: 'فانتازيا · 4K HDR',
  },
  {
    id: 'cocomelon-le-film',
    src: '/assets/aistudio/t_l_chargement_a99aa022.jfif',
    titleFr: 'CoComelon : Le Film',
    titleEn: 'CoComelon: The Movie',
    titleAr: 'كوكوميلون: الفيلم',
    metaFr: 'Jeunesse · Animation',
    metaEn: 'Kids · Animation',
    metaAr: 'أطفال · رسوم متحركة',
  },
  {
    id: 'star-wars',
    src: '/assets/aistudio/images__5__e9d9b497.jfif',
    titleFr: 'Star Wars · Saga Cinéma',
    titleEn: 'Star Wars · Cinema Saga',
    titleAr: 'حرب النجوم · ملحمة السينما',
    metaFr: 'Science-Fiction · 4K HDR',
    metaEn: 'Sci-Fi · 4K HDR',
    metaAr: 'خيال علمي · 4K HDR',
  },
  {
    id: 'avengers-secret-wars',
    src: '/assets/aistudio/images__2__f90a5f07.jfif',
    titleFr: 'Avengers : Secret Wars',
    titleEn: 'Avengers: Secret Wars',
    titleAr: 'أفنجرز: الحروب السرية',
    metaFr: 'Action · Blockbuster',
    metaEn: 'Action · Blockbuster',
    metaAr: 'أكشن · أفلام كبرى',
  },
  {
    id: 'the-batman',
    src: '/assets/aistudio/images__1__88293f4b.jfif',
    titleFr: 'The Batman · Sélection Cinéma',
    titleEn: 'The Batman · Cinema Selection',
    titleAr: 'باتمان · مختارات السينما',
    metaFr: 'Thriller · Ultra HD',
    metaEn: 'Thriller · Ultra HD',
    metaAr: 'تشويق · Ultra HD',
  },
  {
    id: 'lotr-gollum',
    src: '/assets/aistudio/images_38613749.jfif',
    titleFr: 'Le Seigneur des Anneaux',
    titleEn: 'Lord of the Rings',
    titleAr: 'سيد الخواتم',
    metaFr: 'Fantastique · VOD 4K',
    metaEn: 'Fantasy · 4K VOD',
    metaAr: 'فانتازيا · VOD 4K',
  },
  {
    id: 'ice-age',
    src: '/assets/aistudio/images__3__b12865fe.jfif',
    titleFr: 'L’Âge de Glace',
    titleEn: 'Ice Age',
    titleAr: 'العصر الجليدي',
    metaFr: 'Animation · Famille',
    metaEn: 'Animation · Family',
    metaAr: 'رسوم متحركة · عائلي',
  },
  {
    id: 'marvel-universe',
    src: '/assets/aistudio/images__4__c85b786e.jfif',
    titleFr: 'Univers Marvel Studios',
    titleEn: 'Marvel Studios Universe',
    titleAr: 'عالم مارفل السينمائي',
    metaFr: 'Aventure · Collection',
    metaEn: 'Adventure · Collection',
    metaAr: 'مغامرة · مجموعة كاملة',
  },
];

export const DEFAULT_PLANS: Plan[] = [
  {
    id: 'plan_1m',
    slug: 'essentiel-1-mois',
    nameFr: 'Formule Découverte · 1 mois',
    nameEn: 'Discovery Plan · 1 Month',
    nameAr: 'باقة الاكتشاف · شهر واحد',
    durationMonths: 1,
    priceEur: 15,
    isHighlighted: false,
    isActive: true,
    sortOrder: 1,
    featuresFr: [
      'Accès complet aux chaînes TV sous licence',
      'Catalogue VOD cinéma et documentaires 4K',
      'Streaming fluide Ultra HD & Full HD',
      'Compatible Smart TV, mobile et PC',
      'Support client réactif 7j/7',
    ],
    featuresEn: [
      'Full access to licensed live TV channels',
      '4K cinema and documentary VOD catalog',
      'Smooth Ultra HD & Full HD streaming',
      'Smart TV, mobile and desktop compatible',
      'Responsive 7/7 customer support',
    ],
    featuresAr: [
      'وصول كامل للقنوات التلفزيونية المرخصة',
      'مكتبة أفلام ووثائقيات بدقة 4K',
      'بث مستقر بجودة Ultra HD و Full HD',
      'متوافق مع التلفاز الذكي والهاتف والكمبيوتر',
      'دعم فني متواصل طوال أيام الأسبوع',
    ],
  },
  {
    id: 'plan_6m',
    slug: 'confort-6-mois',
    nameFr: 'Formule Confort · 6 mois',
    nameEn: 'Comfort Plan · 6 Months',
    nameAr: 'باقة الراحة · 6 أشهر',
    durationMonths: 6,
    priceEur: 50,
    isHighlighted: false,
    isActive: true,
    sortOrder: 2,
    featuresFr: [
      'Accès intégral 6 mois sans interruption',
      'Serveurs européens haute disponibilité',
      'Qualité 4K HDR & son Dolby compatible',
      'Guide TV (EPG) et rattrapage inclus',
      'Assistance prioritaire par WhatsApp',
    ],
    featuresEn: [
      '6 months uninterrupted full access',
      'High-availability European streaming servers',
      '4K HDR picture & multi-audio support',
      'Electronic Program Guide (EPG) & catch-up',
      'Priority WhatsApp & email assistance',
    ],
    featuresAr: [
      'وصول متكامل لمدة 6 أشهر دون انقطاع',
      'خوادم أوروبية عالية الاستقرار والأداء',
      'جودة صورة 4K HDR مع صوت عالي الدقة',
      'دليل البرامج الإلكتروني وميزة إعادة المشاهدة',
      'أولوية الدعم عبر واتساب والبريد',
    ],
  },
  {
    id: 'plan_12m',
    slug: 'premium-12-mois',
    nameFr: 'Offre Annuelle · 12 mois',
    nameEn: 'Annual Premium · 12 Months',
    nameAr: 'الباقة السنوية · 12 شهراً',
    durationMonths: 12,
    priceEur: 80,
    isHighlighted: true,
    isActive: true,
    sortOrder: 3,
    featuresFr: [
      'Meilleur tarif annuel : seulement 6,67 € / mois',
      'Catalogue complet sous licence 4K UHD',
      'Mises à jour hebdomadaires VOD incluses',
      'Technologie anti-coupure et bande passante dédiée',
      'Support VIP 24/7 et configuration guidée',
    ],
    featuresEn: [
      'Best annual value: only €6.67 / month',
      'Complete licensed 4K UHD live & VOD catalog',
      'Weekly licensed catalog updates included',
      'Dedicated high-bitrate anti-buffering routing',
      '24/7 VIP support & guided device setup',
    ],
    featuresAr: [
      'أفضل قيمة سنوية: 6.67 يورو فقط شهرياً',
      'كتالوج كامل مرخص بدقة 4K UHD',
      'تحديثات أسبوعية مستمرة للمكتبة المرخصة',
      'تقنية بث ثابتة بدون تقطيع وبسعة مخصصة',
      'دعم VIP على مدار الساعة وتثبيت موجه',
    ],
  },
];

export const DEFAULT_SITE_CONTENT: SiteContent = {
  heroTitleFr: 'Votre divertissement, sans limites',
  heroTitleEn: 'Your entertainment, without limits',
  heroTitleAr: 'ترفيهك الرقمي، بلا حدود',
  heroSubtitleFr:
    'Accédez à une sélection internationale de chaînes TV en direct, d’événements sportifs et de films à la demande sous licence officielle, diffusés en 4K Ultra HD sur tous vos écrans.',
  heroSubtitleEn:
    'Stream an international selection of licensed live TV channels, live sports broadcasts, and on-demand cinema in crisp 4K Ultra HD across all your devices.',
  heroSubtitleAr:
    'استمتع بمجموعة دولية من القنوات التلفزيونية المرخصة، والبطولات المباشرة، والأفلام حسب الطلب بدقة 4K Ultra HD على جميع شاشاتك.',
  whatsappNumber: '0032466151535',
  supportEmail: 'support@nova-iptv.eu',
  licensingNoticeFr:
    'AMINE NOVA distribue exclusivement des chaînes, flux en direct et contenus à la demande pour lesquels la plateforme détient les licences et autorisations de diffusion requises.',
  licensingNoticeEn:
    'AMINE NOVA exclusively distributes channels, live broadcasts, and on-demand content for which the platform holds valid distribution licenses and authorizations.',
  licensingNoticeAr:
    'تلتزم منصة AMINE NOVA بتوزيع القنوات والبث المباشر والمحتوى حسب الطلب الحاصل على التراخيص والتصاريح القانونية اللازمة فقط.',
};

export interface TestimonialItem {
  id: string;
  name: string;
  city: string;
  avatar: string;
  rating: number;
  planLabelFr: string;
  planLabelEn: string;
  planLabelAr: string;
  quoteFr: string;
  quoteEn: string;
  quoteAr: string;
}

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 't1',
    name: 'Julien Mercier',
    city: 'Lyon, France',
    avatar: ASSETS.avatar1,
    rating: 5,
    planLabelFr: 'Abonné 12 mois · Smart TV OLED',
    planLabelEn: '12-Month Member · OLED Smart TV',
    planLabelAr: 'مشترك سنوي · تلفاز ذكي OLED',
    quoteFr:
      'Avant de passer sur AMINE NOVA, je subissais des coupures pendant les grands matchs. Depuis mon activation il y a neuf mois, l’image reste nette en 4K et le guide des programmes est immédiat.',
    quoteEn:
      'Before switching to AMINE NOVA, live matches buffered constantly. Nine months in, 4K streams start instantly on my OLED TV and the program guide stays reliable every evening.',
    quoteAr:
      'قبل الانتقال إلى AMINE NOVA كنت أعاني من التقطيع أثناء المباريات. منذ تفعيل الباقة السنوية قبل تسعة أشهر، الصورة مستقرة بدقة 4K ودليل البرامج سريع جداً.',
  },
  {
    id: 't2',
    name: 'Salma Benali',
    city: 'Bruxelles, Belgique',
    avatar: ASSETS.avatar2,
    rating: 5,
    planLabelFr: 'Abonnée 6 mois · Apple TV & iPad',
    planLabelEn: '6-Month Member · Apple TV & iPad',
    planLabelAr: 'مشتركة 6 أشهر · Apple TV و iPad',
    quoteFr:
      'L’accompagnement pour configurer mon Apple TV a pris moins de cinq minutes sur WhatsApp. La qualité audio multilingue et la fluidité sur tablette en déplacement font toute la différence.',
    quoteEn:
      'Setting up my Apple TV took under five minutes with WhatsApp guidance. Multi-language audio tracks and smooth tablet playback while traveling make it effortless.',
    quoteAr:
      'تم تفعيل الاشتراك على Apple TV في أقل من خمس دقائق عبر واتساب. تعدد اللغات الصوتية وسلاسة التشغيل على الجهاز اللوحي أثناء السفر تجربة ممتازة.',
  },
  {
    id: 't3',
    name: 'Marc-Antoine Lefèvre',
    city: 'Genève, Suisse',
    avatar: ASSETS.avatar3,
    rating: 5,
    planLabelFr: 'Abonné 12 mois · Box Android 4K',
    planLabelEn: '12-Month Member · 4K Android Box',
    planLabelAr: 'مشترك سنوي · جهاز Android 4K',
    quoteFr:
      'J’apprécie particulièrement la transparence du service, la facturation claire et la stabilité constante des flux en Ultra HD, même aux heures de forte audience le week-end.',
    quoteEn:
      'I appreciate the transparent licensing, clean billing receipt, and rock-solid Ultra HD streams even during peak weekend prime-time hours.',
    quoteAr:
      'أقدّر كثيراً شفافية الخدمة ووضوح الفوترة، والأهم ثبات البث بدقة Ultra HD حتى في أوقات الذروة نهاية الأسبوع.',
  },
];

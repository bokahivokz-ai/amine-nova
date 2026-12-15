import type { Locale } from '../types';

export interface TranslationBundle {
  nav: {
    plans: string;
    advantages: string;
    devices: string;
    reviews: string;
    faq: string;
    support: string;
    admin: string;
    clientPortal: string;
    choosePlan: string;
  };
  hero: {
    kicker: string;
    ctaPrimary: string;
    ctaSecondary: string;
    statStreams: string;
    statQuality: string;
    statSupport: string;
    statActivation: string;
  };
  advantages: {
    kicker: string;
    title: string;
    subtitle: string;
    items: {
      title: string;
      desc: string;
    }[];
  };
  pricing: {
    kicker: string;
    title: string;
    subtitle: string;
    annualHighlight: string;
    perMonthEquivalent: string;
    chooseButton: string;
    monthsUnit: string;
    monthUnitSingular: string;
    vatIncluded: string;
  };
  showcase: {
    kicker: string;
    title: string;
    subtitle: string;
    pauseAnim: string;
    playAnim: string;
  };
  channels: {
    kicker: string;
    title: string;
    subtitle: string;
    categoriesLine: string;
    highlights: {
      title: string;
      desc: string;
    }[];
    cta: string;
  };
  devices: {
    kicker: string;
    title: string;
    subtitle: string;
    list: {
      name: string;
      detail: string;
    }[];
  };
  reviews: {
    kicker: string;
    title: string;
    subtitle: string;
  };
  faq: {
    kicker: string;
    title: string;
    subtitle: string;
    items: {
      q: string;
      a: string;
    }[];
  };
  support: {
    kicker: string;
    title: string;
    subtitle: string;
    whatsappTitle: string;
    whatsappDesc: string;
    whatsappCta: string;
    formTitle: string;
    nameLabel: string;
    emailLabel: string;
    subjectLabel: string;
    messageLabel: string;
    submitButton: string;
    submitting: string;
    successTitle: string;
    successDesc: string;
  };
  checkout: {
    title: string;
    cartEmpty: string;
    selectedPlan: string;
    changePlan: string;
    stepCustomer: string;
    stepPayment: string;
    stepConfirm: string;
    fullName: string;
    email: string;
    phone: string;
    deviceLabel: string;
    paymentMethodLabel: string;
    cardMethod: string;
    sepaMethod: string;
    paypalMethod: string;
    cardNumberLabel: string;
    cardExpiryLabel: string;
    cardCvcLabel: string;
    sepaInfo: string;
    paypalInfo: string;
    gdprConsent: string;
    payNow: string;
    processing: string;
    orderConfirmedTitle: string;
    orderConfirmedSubtitle: string;
    orderNumberLabel: string;
    paymentRefLabel: string;
    nextStepsTitle: string;
    nextStepsDesc: string;
    whatsappConfirm: string;
    close: string;
    totalLabel: string;
  };
  footer: {
    tagline: string;
    navigationTitle: string;
    legalTitle: string;
    privacy: string;
    terms: string;
    legalNotice: string;
    cookies: string;
    rights: string;
    complianceTag: string;
    downloadHtml: string;
  };
  cookies: {
    bannerTitle: string;
    bannerDesc: string;
    acceptAll: string;
    essentialOnly: string;
    customize: string;
  };
  clientPortal: {
    title: string;
    subtitle: string;
    signInGoogle: string;
    signOut: string;
    myOrders: string;
    myTickets: string;
    noOrders: string;
    noTickets: string;
  };
}

export const TRANSLATIONS: Record<Locale, TranslationBundle> = {
  fr: {
    nav: {
      plans: 'Abonnements',
      advantages: 'Avantages',
      devices: 'Appareils',
      reviews: 'Avis',
      faq: 'FAQ',
      support: 'Support',
      admin: 'Administration',
      clientPortal: 'Espace client',
      choosePlan: 'Découvrir nos offres',
    },
    hero: {
      kicker: 'Streaming 4K Ultra HD · Diffusion sous licence officielle',
      ctaPrimary: 'Découvrir nos abonnements',
      ctaSecondary: 'Nous contacter',
      statStreams: '4K Ultra HD',
      statQuality: '99,9 % Disponibilité',
      statSupport: 'Support 24/7',
      statActivation: 'Activation < 10 min',
    },
    advantages: {
      kicker: 'Architecture & Fiabilité',
      title: 'Une expérience télévisuelle pensée pour l’exigence',
      subtitle:
        'Infrastructure réseau européenne dédiée, conformité stricte des droits de diffusion et accompagnement humain à chaque étape.',
      items: [
        {
          title: '01. Contenus 100 % sous licence',
          desc: 'AMINE NOVA distribue uniquement des chaînes TV, films et flux pour lesquels nous disposons des autorisations et licences officielles.',
        },
        {
          title: '02. Qualité 4K HDR sans coupure',
          desc: 'Routage intelligent haute capacité garantissant un débit stable pour le sport en direct et le cinéma à la demande.',
        },
        {
          title: '03. Activation rapide & guidée',
          desc: 'Recevez vos identifiants chiffrés immédiatement après validation du paiement et configurez votre écran en quelques minutes.',
        },
        {
          title: '04. Paiement sécurisé & RGPD',
          desc: 'Transactions protégées par chiffrement TLS, sans conservation de données bancaires, et respect total de votre vie privée.',
        },
      ],
    },
    pricing: {
      kicker: 'Abonnements & Tarifs',
      title: 'Des formules transparentes, sans engagement caché',
      subtitle:
        'Choisissez la durée adaptée à vos usages. Tous nos abonnements incluent l’accès complet au catalogue sous licence et le support dédié.',
      annualHighlight: 'Offre Annuelle · Meilleure valeur',
      perMonthEquivalent: 'soit 6,67 € / mois',
      chooseButton: 'Choisir cet abonnement',
      monthsUnit: 'mois',
      monthUnitSingular: 'mois',
      vatIncluded: 'TTC · Paiement unique sans renouvellement forcé',
    },
    showcase: {
      kicker: 'Cinéma & VOD 4K',
      title: 'Les grands classiques et sorties cinéma à la demande',
      subtitle:
        'Retrouvez sagas cultes, blockbusters d’action et films d’animation pour toute la famille en Ultra HD et son multilingue.',
      pauseAnim: 'Mettre en pause',
      playAnim: 'Relancer l’animation',
    },
    channels: {
      kicker: 'Bouquet Chaînes TV en Direct',
      title: 'Vos chaînes francophones, sportives et internationales réunies',
      subtitle:
        'Un bouquet complet couvrant l’actualité, le sport en direct, le cinéma, les documentaires, la musique et les programmes jeunesse, diffusé sans coupure.',
      categoriesLine: 'Généralistes · Sport · Cinéma · Documentaires · Jeunesse · Info',
      highlights: [
        {
          title: 'Chaînes nationales & francophones',
          desc: 'TF1, France 2, France 3, France 5, TV5Monde, RTL9, TMC et chaînes thématiques.',
        },
        {
          title: 'Sport, découverte & jeunesse',
          desc: 'Fox Sports, AB Moteurs, Toute l’Histoire, Animaux, Science & Vie TV, Tiji et Mangas.',
        },
      ],
      cta: 'Accéder aux chaînes avec un abonnement',
    },
    devices: {
      kicker: 'Écosystème Multi-Écrans',
      title: 'Compatible avec tous vos appareils connectés',
      subtitle:
        'Profitez de votre abonnement AMINE NOVA sur grand écran dans votre salon ou en déplacement sur tablette et smartphone.',
      list: [
        {
          name: 'Smart TV',
          detail: 'Samsung Tizen, LG webOS, Sony & Android TV',
        },
        {
          name: 'Ordinateurs',
          detail: 'Windows, macOS & navigateurs web modernes',
        },
        {
          name: 'Mobiles & Tablettes',
          detail: 'iOS (iPhone, iPad) & smartphones Android',
        },
        {
          name: 'Boîtiers Streaming',
          detail: 'Apple TV 4K, NVIDIA Shield, Fire TV & Box Android',
        },
      ],
    },
    reviews: {
      kicker: 'Témoignages Clients',
      title: 'Approuvé par des foyers exigeants en Europe',
      subtitle: 'Retours vérifiés de nos abonnés sur la stabilité des flux et la réactivité du support.',
    },
    faq: {
      kicker: 'Questions Fréquentes',
      title: 'Tout savoir avant de démarrer',
      subtitle: 'Réponses claires sur l’activation, la compatibilité matérielle, la sécurité et les licences.',
      items: [
        {
          q: 'Combien de temps faut-il pour activer mon abonnement AMINE NOVA ?',
          a: 'L’activation est immédiate après la confirmation de votre paiement. Vous recevez votre numéro de commande et les instructions de connexion par e-mail ainsi que sur l’écran de confirmation.',
        },
        {
          q: 'Quels appareils sont compatibles avec le service ?',
          a: 'AMINE NOVA fonctionne sur Smart TV (Samsung, LG, Android TV), Apple TV, boîtiers Android, ordinateurs Windows/Mac, ainsi que sur iPhone, iPad et smartphones Android.',
        },
        {
          q: 'Les contenus diffusés sont-ils légaux et sous licence ?',
          a: 'Oui. AMINE NOVA s’engage à ne proposer exclusivement que des chaînes TV, films et programmes à la demande pour lesquels la plateforme dispose des droits et autorisations de distribution nécessaires.',
        },
        {
          q: 'Mes données de paiement sont-elles protégées ?',
          a: 'Toutes les transactions transitent par un prestataire de paiement compatible et chiffré. Aucune donnée complète de carte bancaire n’est stockée sur nos serveurs.',
        },
        {
          q: 'Puis-je obtenir de l’aide pour configurer ma télévision ?',
          a: 'Bien sûr. Notre équipe technique vous accompagne 7j/7 via WhatsApp ou via notre formulaire de support intégré jusqu’à l’affichage parfait sur votre écran.',
        },
      ],
    },
    support: {
      kicker: 'Assistance & Contact',
      title: 'Une question ? Notre équipe vous répond rapidement',
      subtitle:
        'Contactez un conseiller technique directement sur WhatsApp ou envoyez une demande écrite suivie dans notre console de support.',
      whatsappTitle: 'Support direct WhatsApp',
      whatsappDesc: 'Assistance installation, test de compatibilité et suivi de commande en temps réel.',
      whatsappCta: 'Discuter sur WhatsApp',
      formTitle: 'Envoyer un message au support',
      nameLabel: 'Nom complet',
      emailLabel: 'Adresse e-mail',
      subjectLabel: 'Objet de la demande',
      messageLabel: 'Votre message',
      submitButton: 'Envoyer la demande',
      submitting: 'Envoi en cours...',
      successTitle: 'Demande enregistrée',
      successDesc: 'Votre ticket a bien été transmis à notre équipe. Vous recevrez une réponse sous peu.',
    },
    checkout: {
      title: 'Finaliser votre abonnement',
      cartEmpty: 'Sélectionnez une formule pour commencer.',
      selectedPlan: 'Formule sélectionnée',
      changePlan: 'Changer de formule',
      stepCustomer: 'Vos coordonnées',
      stepPayment: 'Paiement sécurisé',
      stepConfirm: 'Confirmation',
      fullName: 'Nom complet',
      email: 'Adresse e-mail',
      phone: 'Téléphone / WhatsApp',
      deviceLabel: 'Appareil principal',
      paymentMethodLabel: 'Moyen de paiement sécurisé',
      cardMethod: 'Carte bancaire',
      sepaMethod: 'Virement instantané SEPA',
      paypalMethod: 'Portefeuille PayPal',
      cardNumberLabel: '4 derniers chiffres ou référence carte (simulation sécurisée)',
      cardExpiryLabel: 'Expiration (MM/AA)',
      cardCvcLabel: 'Code sécurité',
      sepaInfo: 'Un mandat SEPA instantané sécurisé sera généré et validé par notre prestataire bancaire.',
      paypalInfo: 'Autorisation de paiement express vérifiée via votre compte PayPal.',
      gdprConsent:
        'J’accepte les Conditions Générales de Vente et la Politique de Confidentialité d’AMINE NOVA.',
      payNow: 'Valider et payer',
      processing: 'Traitement sécurisé...',
      orderConfirmedTitle: 'Commande confirmée',
      orderConfirmedSubtitle: 'Votre abonnement AMINE NOVA est enregistré et prêt pour l’activation.',
      orderNumberLabel: 'Numéro de commande',
      paymentRefLabel: 'Référence transaction',
      nextStepsTitle: 'Étapes d’activation',
      nextStepsDesc:
        'Conservez votre référence ci-dessus. Notre support reste disponible sur WhatsApp pour vous guider lors de la première connexion sur votre appareil.',
      whatsappConfirm: 'Contacter le support WhatsApp',
      close: 'Fermer',
      totalLabel: 'Total TTC',
    },
    footer: {
      tagline: 'Plateforme premium de télévision numérique et VOD sous licence officielle.',
      navigationTitle: 'Navigation',
      legalTitle: 'Conformité & Légal',
      privacy: 'Politique de confidentialité',
      terms: 'Conditions générales de vente',
      legalNotice: 'Mentions légales',
      cookies: 'Gestion des cookies',
      rights: 'Tous droits réservés.',
      complianceTag: 'Diffusion sous licence · Paiement chiffré · Protection RGPD',
      downloadHtml: 'Télécharger le fichier HTML',
    },
    cookies: {
      bannerTitle: 'Gestion de vos préférences de confidentialité',
      bannerDesc:
        'AMINE NOVA utilise des cookies essentiels au fonctionnement du panier et de la sécurité, ainsi que des cookies analytiques optionnels.',
      acceptAll: 'Tout accepter',
      essentialOnly: 'Essentiels uniquement',
      customize: 'Paramètres',
    },
    clientPortal: {
      title: 'Mon Espace Client & Commandes',
      subtitle: 'Connectez-vous avec Google pour retrouver l’historique de vos abonnements et demandes de support.',
      signInGoogle: 'Continuer avec Google',
      signOut: 'Se déconnecter',
      myOrders: 'Mes commandes',
      myTickets: 'Mes demandes de support',
      noOrders: 'Aucune commande associée à ce compte pour le moment.',
      noTickets: 'Aucune demande de support associée à ce compte.',
    },
  },
  en: {
    nav: {
      plans: 'Plans',
      advantages: 'Benefits',
      devices: 'Devices',
      reviews: 'Reviews',
      faq: 'FAQ',
      support: 'Support',
      admin: 'Admin',
      clientPortal: 'Account',
      choosePlan: 'View Plans',
    },
    hero: {
      kicker: '4K Ultra HD Streaming · Officially Licensed Distribution',
      ctaPrimary: 'Explore subscription plans',
      ctaSecondary: 'Contact us',
      statStreams: '4K Ultra HD',
      statQuality: '99.9% Uptime',
      statSupport: '24/7 Support',
      statActivation: 'Setup < 10 min',
    },
    advantages: {
      kicker: 'Architecture & Reliability',
      title: 'Television engineered for uninterrupted clarity',
      subtitle:
        'Dedicated European delivery infrastructure, strict licensing compliance, and responsive human support at every step.',
      items: [
        {
          title: '01. Strictly Licensed Content',
          desc: 'AMINE NOVA exclusively delivers live TV channels, films, and on-demand programs for which we hold valid distribution rights.',
        },
        {
          title: '02. Buffer-Free 4K HDR Quality',
          desc: 'High-capacity intelligent routing engineered to keep live broadcasts and on-demand cinema smooth during peak hours.',
        },
        {
          title: '03. Instant Guided Activation',
          desc: 'Receive your encrypted access details immediately upon payment verification and configure your screen in minutes.',
        },
        {
          title: '04. Encrypted Payment & GDPR',
          desc: 'Protected checkout via a compatible payment processor with zero raw card storage and full customer data privacy.',
        },
      ],
    },
    pricing: {
      kicker: 'Subscriptions & Pricing',
      title: 'Transparent plans, zero hidden commitments',
      subtitle:
        'Choose the billing duration that suits your household. Every plan includes full licensed catalog access and 7/7 support.',
      annualHighlight: 'Annual Plan · Best Value',
      perMonthEquivalent: 'only €6.67 / month',
      chooseButton: 'Choose this plan',
      monthsUnit: 'months',
      monthUnitSingular: 'month',
      vatIncluded: 'VAT included · One-time payment without forced auto-renewal',
    },
    showcase: {
      kicker: 'Cinema & 4K VOD',
      title: 'Iconic sagas and blockbuster cinema on demand',
      subtitle:
        'Stream timeless franchises, action premieres, and family animation in crisp Ultra HD with multi-language audio tracks.',
      pauseAnim: 'Pause motion',
      playAnim: 'Play motion',
    },
    channels: {
      kicker: 'Live TV Channel Lineup',
      title: 'French, European, sports, and international channels in one place',
      subtitle:
        'Enjoy a curated live television lineup spanning live sports, news, cinema, documentaries, music, and family programming with rock-solid stability.',
      categoriesLine: 'General TV · Live Sports · Cinema · Documentaries · Kids · News',
      highlights: [
        {
          title: 'National & European networks',
          desc: 'TF1, France 2, France 3, France 5, TV5Monde, RTL9, TMC, and regional favorites.',
        },
        {
          title: 'Sports, science & family channels',
          desc: 'Fox Sports, AB Moteurs, Toute l’Histoire, Science & Vie TV, Tiji, and Mangas.',
        },
      ],
      cta: 'Unlock full channel lineup',
    },
    devices: {
      kicker: 'Multi-Screen Ecosystem',
      title: 'Seamless playback on every connected screen',
      subtitle:
        'Watch AMINE NOVA on your living room Smart TV or continue seamlessly on your tablet, laptop, or smartphone.',
      list: [
        {
          name: 'Smart TVs',
          detail: 'Samsung Tizen, LG webOS, Sony & Android TV',
        },
        {
          name: 'Computers',
          detail: 'Windows, macOS & modern desktop browsers',
        },
        {
          name: 'Phones & Tablets',
          detail: 'iOS (iPhone, iPad) & Android mobile devices',
        },
        {
          name: 'Streaming Boxes',
          detail: 'Apple TV 4K, NVIDIA Shield, Fire TV & Android Boxes',
        },
      ],
    },
    reviews: {
      kicker: 'Customer Testimonials',
      title: 'Trusted by households across Europe',
      subtitle: 'Verified subscriber feedback on 4K stream reliability and technical support speed.',
    },
    faq: {
      kicker: 'Frequently Asked Questions',
      title: 'Everything you need to know',
      subtitle: 'Clear answers about activation time, supported devices, payment security, and content licensing.',
      items: [
        {
          q: 'How quickly is my AMINE NOVA subscription activated?',
          a: 'Activation is processed immediately once your payment is confirmed. Your order number and setup instructions appear on screen and are stored for instant support verification.',
        },
        {
          q: 'Which devices can I use with AMINE NOVA?',
          a: 'You can stream on Smart TVs (Samsung, LG, Android TV), Apple TV, Android streaming boxes, Windows/Mac computers, and iOS or Android phones and tablets.',
        },
        {
          q: 'Is all distributed content properly licensed?',
          a: 'Yes. AMINE NOVA exclusively distributes channels, live feeds, and on-demand titles for which the platform maintains valid distribution licenses and authorizations.',
        },
        {
          q: 'How is my payment and personal data secured?',
          a: 'Payments are validated through a compliant encrypted processor without storing raw card numbers, and personal records follow strict GDPR protection rules.',
        },
        {
          q: 'Can your team help me configure my TV?',
          a: 'Absolutely. Reach our specialists anytime via WhatsApp or the support form below for step-by-step setup assistance.',
        },
      ],
    },
    support: {
      kicker: 'Support & Contact',
      title: 'Need assistance? Talk to our specialists',
      subtitle:
        'Message an onboarding specialist directly on WhatsApp or submit a tracked support ticket below.',
      whatsappTitle: 'Direct WhatsApp Concierge',
      whatsappDesc: 'Live device setup help, compatibility checks, and order follow-up.',
      whatsappCta: 'Chat on WhatsApp',
      formTitle: 'Send a support request',
      nameLabel: 'Full name',
      emailLabel: 'Email address',
      subjectLabel: 'Subject',
      messageLabel: 'Your message',
      submitButton: 'Submit ticket',
      submitting: 'Sending...',
      successTitle: 'Request received',
      successDesc: 'Your support ticket has been saved. Our team will respond shortly.',
    },
    checkout: {
      title: 'Complete your subscription',
      cartEmpty: 'Select a subscription plan to continue.',
      selectedPlan: 'Selected plan',
      changePlan: 'Switch plan',
      stepCustomer: 'Your details',
      stepPayment: 'Secure payment',
      stepConfirm: 'Confirmation',
      fullName: 'Full name',
      email: 'Email address',
      phone: 'Phone / WhatsApp',
      deviceLabel: 'Primary device',
      paymentMethodLabel: 'Secure payment method',
      cardMethod: 'Credit / Debit Card',
      sepaMethod: 'Instant SEPA Transfer',
      paypalMethod: 'PayPal Wallet',
      cardNumberLabel: 'Last 4 digits or tokenized card reference',
      cardExpiryLabel: 'Expiry (MM/YY)',
      cardCvcLabel: 'CVC',
      sepaInfo: 'A secure SEPA instant transfer reference will be generated by our payment partner.',
      paypalInfo: 'Express payment authorization verified through your PayPal wallet.',
      gdprConsent: 'I accept the AMINE NOVA Terms of Sale and Privacy Policy.',
      payNow: 'Confirm & Pay',
      processing: 'Processing securely...',
      orderConfirmedTitle: 'Order Confirmed',
      orderConfirmedSubtitle: 'Your AMINE NOVA subscription is recorded and ready for activation.',
      orderNumberLabel: 'Order number',
      paymentRefLabel: 'Payment reference',
      nextStepsTitle: 'Activation steps',
      nextStepsDesc:
        'Keep your order reference handy. Our WhatsApp desk is ready whenever you need help linking your screen.',
      whatsappConfirm: 'Message WhatsApp Support',
      close: 'Close',
      totalLabel: 'Total (VAT incl.)',
    },
    footer: {
      tagline: 'Premium licensed digital television and 4K on-demand entertainment platform.',
      navigationTitle: 'Navigation',
      legalTitle: 'Legal & Compliance',
      privacy: 'Privacy Policy',
      terms: 'Terms of Sale',
      legalNotice: 'Legal Notice',
      cookies: 'Cookie Preferences',
      rights: 'All rights reserved.',
      complianceTag: 'Licensed distribution · Encrypted checkout · GDPR protected',
      downloadHtml: 'Download HTML file',
    },
    cookies: {
      bannerTitle: 'Privacy & Cookie Settings',
      bannerDesc:
        'AMINE NOVA uses essential cookies for checkout security and session preferences, plus optional analytics cookies.',
      acceptAll: 'Accept all',
      essentialOnly: 'Essential only',
      customize: 'Preferences',
    },
    clientPortal: {
      title: 'Client Portal & Order History',
      subtitle: 'Sign in with Google to view your subscription orders and support tickets.',
      signInGoogle: 'Continue with Google',
      signOut: 'Sign out',
      myOrders: 'My orders',
      myTickets: 'My support tickets',
      noOrders: 'No orders found for this account yet.',
      noTickets: 'No support tickets found for this account.',
    },
  },
  ar: {
    nav: {
      plans: 'الباقات',
      advantages: 'المزايا',
      devices: 'الأجهزة',
      reviews: 'آراء العملاء',
      faq: 'الأسئلة الشائعة',
      support: 'الدعم',
      admin: 'لوحة التحكم',
      clientPortal: 'حسابي',
      choosePlan: 'استعراض الباقات',
    },
    hero: {
      kicker: 'بث بدقة 4K Ultra HD · توزيع مرخص رسمياً',
      ctaPrimary: 'استكشاف باقات الاشتراك',
      ctaSecondary: 'تواصل معنا',
      statStreams: 'دقة 4K Ultra HD',
      statQuality: 'جاهزية 99.9%',
      statSupport: 'دعم 24/7',
      statActivation: 'تفعيل خلال دقائق',
    },
    advantages: {
      kicker: 'البنية التقنية والموثوقية',
      title: 'تجربة بث تلفزيوني مصممة بأعلى المعايير',
      subtitle: 'بنية خوادم أوروبية مخصصة، التزام كامل بالتراخيص القانونية، ودعم فني مباشر في كل خطوة.',
      items: [
        {
          title: '01. محتوى مرخص بالكامل',
          desc: 'توزع AMINE NOVA حصرياً القنوات والأفلام والمحتوى حسب الطلب الحاصل على التراخيص والتصاريح الرسمية.',
        },
        {
          title: '02. جودة 4K HDR دون تقطيع',
          desc: 'توجيه ذكي لحركة البيانات يضمن ثبات الصورة في البث المباشر والفعاليات الرياضية والأفلام.',
        },
        {
          title: '03. تفعيل سريع وموجه',
          desc: 'استلم بيانات اشتراكك المشفرة فور تأكيد الدفع مع إرشادات تثبيت واضحة لجميع الأجهزة.',
        },
        {
          title: '04. دفع آمن وحماية البيانات',
          desc: 'معاملات مشفرة بالكامل عبر مزود دفع معتمد دون تخزين بيانات البطاقة، مع احترام كامل للخصوصية.',
        },
      ],
    },
    pricing: {
      kicker: 'الاشتراكات والأسعار',
      title: 'باقات واضحة وشفافة دون التزامات خفية',
      subtitle: 'اختر المدة المناسبة لك. جميع الباقات تشمل الوصول الكامل للكتالوج المرخص والدعم الفني.',
      annualHighlight: 'العرض السنوي · أفضل قيمة',
      perMonthEquivalent: 'ما يعادل 6.67 يورو / شهرياً',
      chooseButton: 'اختر هذه الباقة',
      monthsUnit: 'أشهر',
      monthUnitSingular: 'شهر',
      vatIncluded: 'شامل الضريبة · دفعة واحدة دون تجديد قسري',
    },
    showcase: {
      kicker: 'السينما ومكتبة VOD 4K',
      title: 'أشهر الأفلام والسلاسل السينمائية حسب الطلب',
      subtitle:
        'شاهد أضخم أفلام الأكشن والخيال العلمي وبرامج العائلة بدقة Ultra HD وترجمة متعددة اللغات.',
      pauseAnim: 'إيقاف الحركة',
      playAnim: 'تشغيل الحركة',
    },
    channels: {
      kicker: 'باقة القنوات المباشرة',
      title: 'قنواتك الإخبارية والرياضية والترفيهية في باقة واحدة',
      subtitle:
        'تشكيلة متكاملة من القنوات الأوروبية والعالمية والرياضية والوثائقية وقنوات الأطفال ببث مباشر مستقر على مدار الساعة.',
      categoriesLine: 'قنوات عامة · رياضة · سينما · وثائقيات · أطفال · أخبار',
      highlights: [
        {
          title: 'قنوات عامة وترفيهية كبرى',
          desc: 'TF1 و France 2 و France 3 و France 5 و TV5Monde و RTL9 و TMC.',
        },
        {
          title: 'الرياضة والوثائقيات والأطفال',
          desc: 'Fox Sports و Science & Vie TV و Animaux و Tiji و Mangas.',
        },
      ],
      cta: 'اشترك للوصول إلى جميع القنوات',
    },
    devices: {
      kicker: 'توافق شامل',
      title: 'يعمل بسلاسة على جميع شاشاتك الذكية',
      subtitle: 'شاهد AMINE NOVA على التلفاز الذكي في منزلك أو تابع برامجك عبر الهاتف والكمبيوتر والتابلت.',
      list: [
        {
          name: 'التلفاز الذكي',
          detail: 'Samsung Tizen و LG webOS و Android TV',
        },
        {
          name: 'أجهزة الكمبيوتر',
          detail: 'Windows و macOS والمتصفحات الحديثة',
        },
        {
          name: 'الهواتف والأجهزة اللوحية',
          detail: 'iPhone و iPad وأجهزة Android',
        },
        {
          name: 'أجهزة البث',
          detail: 'Apple TV 4K و NVIDIA Shield و Fire TV',
        },
      ],
    },
    reviews: {
      kicker: 'تجارب العملاء',
      title: 'ثقة آلاف المشتركين في أوروبا والعالم',
      subtitle: 'تقييمات حقيقية حول استقرار البث وسرعة استجابة فريق الدعم.',
    },
    faq: {
      kicker: 'الأسئلة الشائعة',
      title: 'إجابات واضحة قبل الاشتراك',
      subtitle: 'كل ما تحتاج معرفته حول التفعيل، الأجهزة المتوافقة، أمان الدفع والتراخيص.',
      items: [
        {
          q: 'كم يستغرق تفعيل اشتراك AMINE NOVA؟',
          a: 'يتم التفعيل مباشرة بعد تأكيد الدفع. يظهر رقم الطلب وتعليمات التثبيت فوراً على الشاشة.',
        },
        {
          q: 'ما هي الأجهزة المتوافقة مع الخدمة؟',
          a: 'تعمل الخدمة على أجهزة Smart TV و Apple TV وأجهزة Android TV والحواسيب وهواتف iOS و Android.',
        },
        {
          q: 'هل المحتوى المعروض مرخص وقانوني؟',
          a: 'نعم، تلتزم AMINE NOVA بتقديم القنوات والبرامج التي تمتلك لها تراخيص وتصاريح توزيع سارية المفعول فقط.',
        },
        {
          q: 'هل بيانات الدفع محمية؟',
          a: 'جميع المدفوعات تمر عبر قناة مشفرة متوافقة مع معايير الأمان دون حفظ بيانات البطاقة على خوادمنا.',
        },
        {
          q: 'هل يتوفر دعم لمساعدتي في التثبيت؟',
          a: 'بالتأكيد، فريقنا متاح عبر واتساب ونموذج الدعم لمساعدتك خطوة بخطوة حتى يعمل البث بشكل مثالي.',
        },
      ],
    },
    support: {
      kicker: 'الدعم والتواصل',
      title: 'هل لديك استفسار؟ فريقنا جاهز لمساعدتك',
      subtitle: 'تواصل مباشرة عبر واتساب أو أرسل تذكرة دعم ليتم متابعتها من قبل فريقنا.',
      whatsappTitle: 'تواصل فوري عبر واتساب',
      whatsappDesc: 'مساعدة في التثبيت، التحقق من الجهاز ومتابعة الطلبات.',
      whatsappCta: 'تحدث عبر واتساب',
      formTitle: 'إرسال طلب دعم فني',
      nameLabel: 'الاسم الكامل',
      emailLabel: 'البريد الإلكتروني',
      subjectLabel: 'موضوع الطلب',
      messageLabel: 'رسالتك',
      submitButton: 'إرسال الطلب',
      submitting: 'جاري الإرسال...',
      successTitle: 'تم استلام طلبك',
      successDesc: 'تم تسجيل تذكرة الدعم بنجاح وسيتواصل معك فريقنا قريباً.',
    },
    checkout: {
      title: 'إتمام الاشتراك',
      cartEmpty: 'اختر باقة اشتراك للمتابعة.',
      selectedPlan: 'الباقة المختارة',
      changePlan: 'تغيير الباقة',
      stepCustomer: 'بيانات العميل',
      stepPayment: 'الدفع الآمن',
      stepConfirm: 'تأكيد الطلب',
      fullName: 'الاسم الكامل',
      email: 'البريد الإلكتروني',
      phone: 'رقم الهاتف / واتساب',
      deviceLabel: 'الجهاز الرئيسي',
      paymentMethodLabel: 'وسيلة الدفع الآمنة',
      cardMethod: 'بطاقة بنكية',
      sepaMethod: 'تحويل SEPA الفوري',
      paypalMethod: 'محفظة PayPal',
      cardNumberLabel: 'آخر 4 أرقام للبطاقة (محاكاة آمنة)',
      cardExpiryLabel: 'تاريخ الانتهاء (MM/YY)',
      cardCvcLabel: 'رمز التحقق',
      sepaInfo: 'سيتم إنشاء مرجع تحويل SEPA آمن ومؤكد عبر شريك الدفع.',
      paypalInfo: 'تأكيد الدفع السريع عبر حساب PayPal الخاص بك.',
      gdprConsent: 'أوافق على شروط البيع وسياسة الخصوصية الخاصة بـ AMINE NOVA.',
      payNow: 'تأكيد والدفع الآن',
      processing: 'جاري التحقق الآمن...',
      orderConfirmedTitle: 'تم تأكيد الطلب بنجاح',
      orderConfirmedSubtitle: 'تم تسجيل اشتراكك في AMINE NOVA وهو جاهز للتفعيل.',
      orderNumberLabel: 'رقم الطلب',
      paymentRefLabel: 'مرجع العملية',
      nextStepsTitle: 'خطوات التفعيل',
      nextStepsDesc: 'احتفظ برقم الطلب أعلاه. يمكنك التواصل معنا عبر واتساب لإتمام الربط على شاشتك.',
      whatsappConfirm: 'التواصل عبر واتساب',
      close: 'إغلاق',
      totalLabel: 'الإجمالي',
    },
    footer: {
      tagline: 'منصة اشتراكات تلفزيونية وبث 4K مرخصة رسمياً.',
      navigationTitle: 'روابط سريعة',
      legalTitle: 'القانون والامتثال',
      privacy: 'سياسة الخصوصية',
      terms: 'شروط البيع العامة',
      legalNotice: 'إشعار قانوني',
      cookies: 'إدارة ملفات الارتباط',
      rights: 'جميع الحقوق محفوظة.',
      complianceTag: 'بث مرخص · دفع مشفر · حماية البيانات',
      downloadHtml: 'تحميل ملف HTML',
    },
    cookies: {
      bannerTitle: 'إعدادات الخصوصية وملفات الارتباط',
      bannerDesc: 'تستخدم AMINE NOVA ملفات ارتباط أساسية للأمان وعربة التسوق، وملفات تحليلية اختيارية.',
      acceptAll: 'قبول الكل',
      essentialOnly: 'الأساسية فقط',
      customize: 'تخصيص',
    },
    clientPortal: {
      title: 'حسابي وسجل الطلبات',
      subtitle: 'سجل الدخول بحساب Google للاطلاع على طلباتك وتذاكر الدعم.',
      signInGoogle: 'المتابعة عبر Google',
      signOut: 'تسجيل الخروج',
      myOrders: 'طلباتي',
      myTickets: 'طلبات الدعم الخاصة بي',
      noOrders: 'لا توجد طلبات مرتبطة بهذا الحساب حالياً.',
      noTickets: 'لا توجد تذاكر دعم مرتبطة بهذا الحساب.',
    },
  },
};

export type AppLang = 'en' | 'fr';

export interface ExperienceItem {
  id: string;
  company: string;
  role: Record<AppLang, string>;
  period: string;
  location: Record<AppLang, string>;
  category: 'fashion' | 'volunteer';
  narrative: Record<AppLang, string>;
  focusAreas: Record<AppLang, string[]>;
  highlights: Record<AppLang, string[]>;
  charliePrompt: Record<AppLang, string>;
}

export interface EducationItem {
  id: string;
  institution: string;
  location: Record<AppLang, string>;
  period: Record<AppLang, string>;
  degree: Record<AppLang, string>;
  description: Record<AppLang, string>;
}

export interface VoiceStarter {
  id: string;
  languageLabel: string;
  promptLabel: string;
  promptText: string;
}

export const CHARLOTTE_PROFILE = {
  name: 'Charlotte Nonet',
  contact: {
    email: 'charlotte.nonet@efap.com',
    phone: '+33 7 64 46 93 43',
    phoneHref: 'tel:+33764469343',
    linkedinUrl: 'https://www.linkedin.com/in/charlotte-nonet',
    linkedinDisplay: 'linkedin.com/in/charlotte-nonet',
    cvPdfPath: '/assets/aistudio/CV_CHARLOTTE_NONET_308cddd7.pdf',
    portraitPath: '/assets/charlotte-portrait.jpg',
  },
  copy: {
    en: {
      nav: {
        assistant: 'Voice Assistant',
        experience: 'Experience',
        background: 'Background',
        cv: 'CV',
        contact: 'Contact',
      },
      headerCtaIdle: 'Speak with Charlie',
      headerCtaActive: 'Charlie Active',
      hero: {
        locationTag: 'Based in Paris, France · Available Anywhere',
        greeting: 'Bonjour, I’m Charlotte Nonet',
        headline: 'Meet Charlie, my Voice Assistant.',
        summary:
          'Following formative experiences in Parisian fashion houses, Charlotte brings together VIP relations, influencer marketing, and 360° brand activation as she prepares to step into the beauty and cosmetics world.',
        availability:
          'Open to a 6-month end-of-studies internship starting July 2027',
        charlieSpeaks: 'Charlie speaks',
        cvAction: 'Explore my CV',
        contactAction: 'Get in touch',
      },
      stats: [
        { label: 'Internship Target', value: 'July 2027 · 6 Months' },
        { label: 'Academic Track', value: 'EFAP Paris · Master 2' },
        { label: 'Recent Houses', value: 'Ami Paris & Jonak' },
        { label: 'Mobility', value: 'Based in Paris · Worldwide' },
      ],
      experience: {
        eyebrow: 'Selected Journey',
        title: 'Where I’ve Grown',
        filters: {
          all: 'All Roles',
          fashion: 'Fashion & Premium',
          volunteer: 'Volunteering',
        },
        viewMissions: 'View missions',
        lessDetails: 'Less details',
        askCharlie: 'Ask Charlie',
      },
      background: {
        archEyebrow: 'At a Glance',
        archTitle: 'Languages & Mindset',
        languagesHeading: 'Languages I Speak',
        mindsetHeading: 'How I Work',
        interestsHeading: 'What Inspires Me',
        eduEyebrow: 'Academic Path',
        eduTitle: 'Paris & Nagoya',
        pillarsEyebrow: 'Core Capabilities',
        pillarsTitle: 'What I Bring to a Team',
      },
      contactSection: {
        eyebrow: 'Get in Touch',
        title: 'Let’s Connect',
        subtitle:
          'Open to a 6-month end-of-studies internship starting July 2027. Based in Paris and available for opportunities across France and internationally.',
        cvButton: 'View Full CV',
        emailLabel: 'Email',
        copyAddress: 'Copy address',
        phoneLabel: 'Phone',
        copyNumber: 'Copy number',
        linkedinLabel: 'LinkedIn',
        openProfile: 'Open profile',
        copied: 'Copied',
      },
      footer: {
        location: 'Charlotte Nonet · Based in Paris, Available Worldwide',
        powered: 'Voice Assistant powered by Charlie',
      },
    },
    fr: {
      nav: {
        assistant: 'Assistant vocal',
        experience: 'Expériences',
        background: 'Parcours',
        cv: 'Mon CV',
        contact: 'Contact',
      },
      headerCtaIdle: 'Parler à Charlie',
      headerCtaActive: 'Charlie actif',
      hero: {
        locationTag: 'Basée à Paris · Disponible partout',
        greeting: 'Bonjour, je suis Charlotte Nonet',
        headline: 'Voici Charlie, mon assistante vocale.',
        summary:
          "Après plusieurs expériences formatrices dans des maisons de mode parisiennes, je souhaite mettre mes compétences en relations VIP, marketing d'influence et activation de marque 360° au service du secteur de la beauté et des cosmétiques.",
        availability:
          "Ouverte à un stage de fin d'études de 6 mois à partir de juillet 2027",
        charlieSpeaks: 'Charlie parle',
        cvAction: 'Voir mon CV',
        contactAction: 'Me contacter',
      },
      stats: [
        { label: 'Objectif de stage', value: 'Juillet 2027 · 6 mois' },
        { label: 'Formation', value: 'EFAP Paris · Master 2' },
        { label: 'Maisons récentes', value: 'Ami Paris & Jonak' },
        { label: 'Mobilité', value: 'Basée à Paris · Partout' },
      ],
      experience: {
        eyebrow: 'Parcours choisi',
        title: 'Mes expériences',
        filters: {
          all: 'Tout voir',
          fashion: 'Mode & Premium',
          volunteer: 'Bénévolat',
        },
        viewMissions: 'Voir les missions',
        lessDetails: 'Réduire',
        askCharlie: 'Demander à Charlie',
      },
      background: {
        archEyebrow: 'En un clin d’œil',
        archTitle: 'Langues & Savoir-être',
        languagesHeading: 'Langues parlées',
        mindsetHeading: 'Ma façon de travailler',
        interestsHeading: "Centres d'intérêt",
        eduEyebrow: 'Parcours académique',
        eduTitle: 'Paris & Nagoya',
        pillarsEyebrow: 'Compétences clés',
        pillarsTitle: "Ce que j'apporte à une équipe",
      },
      contactSection: {
        eyebrow: 'Échanger',
        title: 'Me contacter',
        subtitle:
          "Ouverte à un stage de fin d'études de 6 mois à partir de juillet 2027. Basée à Paris et mobile partout en France et à l'international.",
        cvButton: 'Voir mon CV',
        emailLabel: 'E-mail',
        copyAddress: "Copier l'adresse",
        phoneLabel: 'Téléphone',
        copyNumber: 'Copier le numéro',
        linkedinLabel: 'LinkedIn',
        openProfile: 'Ouvrir le profil',
        copied: 'Copié',
      },
      footer: {
        location: 'Charlotte Nonet · Basée à Paris, disponible partout',
        powered: 'Assistant vocal propulsé par Charlie',
      },
    },
  },
  experiences: [
    {
      id: 'ami-vip',
      company: 'Ami Paris',
      role: {
        en: 'VIP & Celebrity Assistant Intern (Fr. & Inter.)',
        fr: 'Stage — Assistante VIP & Célébrités (Fr. & Inter.)',
      },
      period: '09/2025 – 02/2026',
      location: { en: 'Paris', fr: 'Paris' },
      category: 'fashion',
      narrative: {
        en: 'Orchestrated international celebrity dressing, global VIP sample logistics, and talent coverage across runway shows and brand collaborations.',
        fr: "Coordination des shoppings célébrités à l'international, gestion des collections VIP et suivi des retombées lors des défilés et lancements.",
      },
      focusAreas: {
        en: [
          'VIP Dressing & Sample Logistics',
          'International Celebrity Gifting',
          'Runway & Launch Events',
        ],
        fr: [
          'Shoppings VIP & Sample Sets',
          'Giftings célébrités internationaux',
          'Défilés & Événements',
        ],
      },
      highlights: {
        en: [
          'Managed styling and shopping requests, dispatches, and returns for French and international talent.',
          'Coordinated reception and international shipments of celebrity giftings.',
          'Tracked and analyzed celebrity press coverage and visibility.',
          'Conducted competitive intelligence and proposed emerging talent profiles.',
          'Managed sample set collections across international VIP offices.',
          'Supported major events including runway shows, collaboration launches, and brand activations.',
        ],
        fr: [
          'Gestion des demandes, envois et retours de shoppings (France & International).',
          'Réception et envois internationaux des giftings célébrités.',
          'Suivi et analyse des retombées célébrités.',
          'Veille concurrentielle et propositions de nouveaux profils.',
          'Gestion de la collection des différents bureaux VIP (envois et retours des samples sets).',
          'Soutien de projets événementiels : défilés, lancements de collaborations, événements.',
        ],
      },
      charliePrompt: {
        en: 'Could you tell me more about Charlotte’s role as VIP & Celebrity Assistant at Ami Paris?',
        fr: "Peux-tu m'en dire plus sur le stage d'assistante VIP et célébrités de Charlotte chez Ami Paris ?",
      },
    },
    {
      id: 'jonak-rp',
      company: 'Jonak',
      role: {
        en: 'Community Management & PR Intern',
        fr: 'Stage — Community Management & RP',
      },
      period: '09/2024 – 02/2025',
      location: { en: 'Paris', fr: 'Paris' },
      category: 'fashion',
      narrative: {
        en: 'Bridged digital community storytelling with press and influencer relations—producing editorial shoots, social video, and seeding campaigns.',
        fr: "Animation des communautés digitales et relations presse/influence : création de contenus vidéo, shootings éditoriaux et coordination des giftings.",
      },
      focusAreas: {
        en: [
          'Influencer Seeding & Press Loans',
          'Editorial Shoots & Video',
          'Social Moderation & UGC',
        ],
        fr: [
          'Influence & Prêts de presse',
          'Shootings & Création vidéo',
          'Réseaux sociaux & UGC',
        ],
      },
      highlights: {
        en: [
          'Moderated and animated brand social media channels; monitored trends and UGC.',
          'Coordinated with Dresscode and managed press loans and media coverage tracking.',
          'Scouted emerging influencers and coordinated influencer giftings and dispatches.',
          'Produced video content, assisted on editorial shoots, wrote blog posts and newsletters, and retouched packshots.',
        ],
        fr: [
          'Modération et animation des réseaux sociaux ; veille des tendances et gestion du contenu UGC.',
          'Coordination avec Dresscode, suivi médiatique et gestion des prêts de presse.',
          'Veille des influenceurs émergents et coordination des giftings.',
          "Création de contenu vidéo, shootings éditoriaux, articles de blog, newsletters et retouche packshots.",
        ],
      },
      charliePrompt: {
        en: 'What did Charlotte accomplish in Community Management & PR at Jonak?',
        fr: "Qu'a réalisé Charlotte lors de son stage en Community Management & RP chez Jonak ?",
      },
    },
    {
      id: 'save-volunteer',
      company: 'SAVE',
      role: {
        en: 'Educational Project Volunteer',
        fr: 'Bénévolat — Projet éducatif',
      },
      period: '03/2024 & 06–07/2025',
      location: { en: 'South Africa', fr: 'Afrique du Sud' },
      category: 'volunteer',
      narrative: {
        en: 'Returned twice to South Africa to teach English to local children and support daily school life through creative, sports, and cultural workshops.',
        fr: "Deux missions humanitaires en Afrique du Sud : cours d'anglais auprès d'enfants, soutien scolaire et ateliers manuels, sportifs et culturels.",
      },
      focusAreas: {
        en: [
          'English Teaching',
          'Cultural & Sports Workshops',
          'School Coordination',
        ],
        fr: [
          "Cours d'anglais",
          'Ateliers culturels & sportifs',
          'Vie scolaire',
        ],
      },
      highlights: {
        en: [
          'Taught English lessons to local school children.',
          'Assisted teachers with daily school coordination and classroom management.',
          'Organized manual, sports, and cultural workshops encouraging personal growth.',
        ],
        fr: [
          "Cours d'anglais dispensés à des enfants.",
          "Aide aux professeurs dans la gestion quotidienne de l'école.",
          'Mise en place d’activités manuelles, sportives et culturelles favorisant le développement personnel.',
        ],
      },
      charliePrompt: {
        en: 'Tell me about Charlotte’s volunteer missions with SAVE in South Africa.',
        fr: "Parle-moi des missions de bénévolat de Charlotte avec SAVE en Afrique du Sud.",
      },
    },
    {
      id: 'ami-360',
      company: 'Ami Paris',
      role: {
        en: 'Marketing 360 Intern',
        fr: 'Stage — Marketing 360',
      },
      period: '01/2024 – 02/2024',
      location: { en: 'Paris', fr: 'Paris' },
      category: 'fashion',
      narrative: {
        en: 'Supported cross-channel brand activations, retail partner campaigns, competitive café/brand benchmarking, and Paris Fashion Week runway operations.',
        fr: "Participation aux opérations marketing 360°, suivi des partenaires retail, benchmarks concurrentiels et soutien lors de la Fashion Week de Paris.",
      },
      focusAreas: {
        en: [
          '360° Campaign Operations',
          'Benchmarking & Reporting',
          'Paris Fashion Week',
        ],
        fr: [
          'Opérations marketing 360°',
          'Benchmarks & Reporting',
          'Paris Fashion Week',
        ],
      },
      highlights: {
        en: [
          'Contributed to strategic construction of 360° marketing operations.',
          'Updated campaign assets across partner brand pages and formatted the annual marketing calendar.',
          'Compiled monthly reports and conducted competitor and brand café benchmarks.',
          'Proposed and simulated derivative merchandise and assisted during the Paris Fashion Week runway show.',
        ],
        fr: [
          "Construction stratégique d'opérations marketing et calendrier annuel.",
          'Mise à jour des assets de campagne sur les pages des marques partenaires.',
          'Reports mensuels et benchmark de la concurrence et de cafés.',
          'Proposition de produits dérivés et aide lors du défilé de la Fashion Week de Paris.',
        ],
      },
      charliePrompt: {
        en: 'How did Charlotte start at Ami Paris during her Marketing 360 internship?',
        fr: "Comment s'est déroulé le premier stage de Charlotte en Marketing 360 chez Ami Paris ?",
      },
    },
  ] as ExperienceItem[],
  education: [
    {
      id: 'aichi',
      institution: 'Aichi Shukutoku University',
      location: { en: 'Nagoya, Japan', fr: 'Nagoya, Japon' },
      period: { en: 'April – August 2026', fr: 'Avril – Août 2026' },
      degree: {
        en: 'University Exchange in Communication & Media',
        fr: 'Échange universitaire en Communication et Médias',
      },
      description: {
        en: 'Five-month academic immersion in Japan exploring cross-cultural media, global communication codes, and everyday Japanese.',
        fr: 'Immersion universitaire de cinq mois au Japon dédiée aux médias interculturels, à la communication internationale et au japonais.',
      },
    },
    {
      id: 'efap',
      institution: 'EFAP',
      location: { en: 'Paris, France', fr: 'Paris, France' },
      period: { en: '2022 – 2027', fr: '2022 – 2027' },
      degree: {
        en: 'Master 2 in Strategic Communication & Marketing',
        fr: 'Master 2 en Communication & Marketing Stratégique',
      },
      description: {
        en: 'Five-year specialized track in brand strategy, public relations, and international marketing taught entirely in English.',
        fr: 'Cursus en 5 ans spécialisé en stratégie de marque, relations publiques et marketing international (programme en anglais).',
      },
    },
  ] as EducationItem[],
  pillars: {
    en: [
      {
        title: 'Brand & 360° Strategy',
        items: [
          '360° Marketing & Brand Activation',
          'Strategic Watch & Competitive Analysis',
          'Project Management',
        ],
      },
      {
        title: 'PR, VIP & Influence',
        items: [
          'Public Relations & Press Loans',
          'Celebrity & Influencer Gifting',
          'Community & UGC Animation',
        ],
      },
      {
        title: 'Creative & Tools',
        items: [
          'Adobe Photoshop, Illustrator & InDesign',
          'Editorial Content & Video Production',
          'Microsoft Office Suite',
        ],
      },
    ],
    fr: [
      {
        title: 'Stratégie & Marketing 360°',
        items: [
          'Marketing 360° & Activation de marque',
          'Veille stratégique & Analyse concurrentielle',
          'Gestion de projets',
        ],
      },
      {
        title: 'RP, VIP & Influence',
        items: [
          'Relations publiques & Prêts presse',
          "Marketing d'influence & Giftings",
          'Community Management & UGC',
        ],
      },
      {
        title: 'Création & Outils',
        items: [
          'Adobe Photoshop, Illustrator & InDesign',
          'Création de contenu & Vidéo',
          'Microsoft Office Suite',
        ],
      },
    ],
  },
  interpersonal: {
    en: [
      'Team Spirit',
      'Curiosity',
      'Creativity',
      'Adaptability',
      'Strong Interpersonal Skills',
    ],
    fr: [
      "Esprit d'équipe",
      'Curiosité',
      'Créativité',
      "Capacité d'adaptation",
      'Bon sens relationnel',
    ],
  },
  charlotteLanguages: {
    en: [
      { name: 'French', level: 'Native' },
      { name: 'English', level: 'B2 · Upper-Intermediate' },
      { name: 'Spanish', level: 'A2 · Elementary' },
      { name: 'Japanese', level: 'A1 · Beginner' },
    ],
    fr: [
      { name: 'Français', level: 'Langue maternelle' },
      { name: 'Anglais', level: 'Niveau B2' },
      { name: 'Espagnol', level: 'Niveau A2' },
      { name: 'Japonais', level: 'Niveau A1' },
    ],
  },
  interests: {
    en: ['Fashion & Beauty', 'Lifestyle & Creativity', 'Culture & Travel'],
    fr: ['Mode & Beauté', 'Lifestyle & Créativité', 'Culture & Voyages'],
  },
};

export const CHARLIE_STARTERS: VoiceStarter[] = [
  {
    id: 'en',
    languageLabel: 'English',
    promptLabel: 'Ask about Ami Paris & Jonak',
    promptText:
      'Hello Charlie! Could you introduce Charlotte and tell me about her experiences at Ami Paris and Jonak?',
  },
  {
    id: 'fr',
    languageLabel: 'Français',
    promptLabel: 'Présentation en français',
    promptText:
      'Bonjour Charlie ! Pouvez-vous présenter le parcours de Charlotte et ses disponibilités de stage à partir de juillet 2027 ?',
  },
  {
    id: 'es',
    languageLabel: 'Español',
    promptLabel: 'Presentación en español',
    promptText:
      '¡Hola Charlie! ¿Podrías presentar la trayectoria de Charlotte y su búsqueda de prácticas para julio de 2027?',
  },
  {
    id: 'jp',
    languageLabel: '日本語',
    promptLabel: '日本語で質問する',
    promptText:
      'こんにちは、チャーリー！日本語でシャーロットの経歴と2027年7月からのインターンシップについて教えていただけますか？',
  },
  {
    id: 'kr',
    languageLabel: '한국어',
    promptLabel: '한국어로 물어보기',
    promptText:
      '안녕하세요 찰리! 한국어로 샤를로트의 경력과 2027년 7월 인턴십 목표를 소개해 줄 수 있나요?',
  },
];

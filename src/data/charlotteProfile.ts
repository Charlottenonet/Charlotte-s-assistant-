export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  period: string;
  location: string;
  category: 'fashion' | 'volunteer';
  highlights: string[];
}

export interface EducationItem {
  id: string;
  institution: string;
  location: string;
  period: string;
  degree: string;
  note?: string;
}

export interface VoiceStarter {
  id: string;
  languageLabel: string;
  promptLabel: string;
  promptText: string;
}

export const CHARLOTTE_PROFILE = {
  name: 'Charlotte Nonet',
  headline: 'Master 2 in Strategic Communication & Marketing',
  availability:
    'Seeking a 6-month end-of-studies internship — preferred start July 2027 (available from April 2027)',
  focus: 'Transitioning premium fashion expertise into beauty & cosmetics',
  summary:
    'Following formative experiences in premium fashion houses in Paris, Charlotte is expanding her strategic communication, VIP relations, and 360° brand marketing skills toward the beauty and cosmetics industry.',
  contact: {
    email: 'charlotte.nonet@efap.com',
    location: 'Paris, France',
    linkedinUrl: 'https://www.linkedin.com/in/charlotte-nonet',
    linkedinDisplay: 'linkedin.com/in/charlotte-nonet',
    cvPdfPath: '/assets/aistudio/CV_CHARLOTTE_NONET_308cddd7.pdf',
  },
  stats: [
    { label: 'Internship Target', value: 'July 2027 (avail. April)' },
    { label: 'Academic Track', value: 'EFAP Paris · Master 2' },
    { label: 'Recent Houses', value: 'Ami Paris & Jonak' },
    { label: 'International', value: 'Nagoya & South Africa' },
  ],
  experiences: [
    {
      id: 'ami-vip',
      company: 'Ami Paris',
      role: 'VIP & Celebrity Assistant Intern (Fr. & Inter.)',
      period: '09/2025 – 02/2026',
      location: 'Paris',
      category: 'fashion',
      highlights: [
        'Managed styling and shopping requests, dispatches, and returns for French and international talent.',
        'Coordinated reception and international shipments of celebrity giftings.',
        'Tracked and analyzed celebrity press coverage and visibility.',
        'Conducted competitive intelligence and proposed emerging talent profiles.',
        'Managed sample set collections across international VIP offices.',
        'Supported major events including runway shows, collaboration launches, and brand activations.',
      ],
    },
    {
      id: 'save-volunteer',
      company: 'SAVE',
      role: 'Educational Project Volunteer',
      period: '03/2024 & 06–07/2025',
      location: 'South Africa',
      category: 'volunteer',
      highlights: [
        'Taught English lessons to local school children.',
        'Assisted teachers with daily school coordination and classroom management.',
        'Organized manual, sports, and cultural workshops encouraging personal growth.',
      ],
    },
    {
      id: 'jonak-rp',
      company: 'Jonak',
      role: 'Community Management & PR Intern',
      period: '09/2024 – 02/2025',
      location: 'Paris',
      category: 'fashion',
      highlights: [
        'Moderated and animated brand social media channels; monitored trends and UGC.',
        'Coordinated with Dresscode and managed press loans and media coverage tracking.',
        'Scouted emerging influencers and coordinated influencer giftings and dispatches.',
        'Produced video content, assisted on editorial shoots, wrote blog posts and newsletters, and retouched packshots.',
      ],
    },
    {
      id: 'ami-360',
      company: 'Ami Paris',
      role: 'Marketing 360 Intern',
      period: '01/2024 – 02/2024',
      location: 'Paris',
      category: 'fashion',
      highlights: [
        'Contributed to strategic construction of 360° marketing operations.',
        'Updated campaign assets across partner brand pages and formatted the annual marketing calendar.',
        'Compiled monthly reports and conducted competitor and brand café benchmarks.',
        'Proposed and simulated derivative merchandise and assisted during the Paris Fashion Week runway show.',
      ],
    },
  ] as ExperienceItem[],
  education: [
    {
      id: 'aichi',
      institution: 'Aichi Shukutoku University',
      location: 'Nagoya, Japan',
      period: 'April – August 2026',
      degree: 'University Exchange in Communication & Media',
    },
    {
      id: 'efap',
      institution: 'EFAP',
      location: 'Paris, France',
      period: '2022 – 2027',
      degree: 'Master 2 in Strategic Communication & Marketing',
      note: 'English-taught program',
    },
  ] as EducationItem[],
  skills: {
    professional: [
      '360° Marketing & Brand Activation',
      'Project Management',
      'Public Relations & Influencer Marketing',
      'Community Management',
      'Content Creation',
      'Strategic Watch & Competitive Analysis',
    ],
    software: [
      'Microsoft Office Suite',
      'Adobe Creative Suite (Photoshop, Illustrator, InDesign)',
    ],
    interpersonal: [
      'Team Spirit',
      'Curiosity',
      'Creativity',
      'Adaptability',
      'Strong Interpersonal Skills',
    ],
  },
  charlotteLanguages: [
    { name: 'French', level: 'Native' },
    { name: 'English', level: 'B2 · Upper-Intermediate' },
    { name: 'Spanish', level: 'A2 · Elementary' },
    { name: 'Japanese', level: 'A1 · Beginner' },
  ],
  interests: ['Fashion & Beauty', 'Lifestyle & Creativity', 'Culture & Travel'],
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

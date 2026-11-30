import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  FileText,
  Globe,
  Linkedin,
  Mail,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { CharlieVoiceStudio } from './components/CharlieVoiceStudio';
import { InlineCvViewer } from './components/InlineCvViewer';
import { PortraitAvatar } from './components/PortraitAvatar';
import { CHARLOTTE_PROFILE, type AppLang } from './data/charlotteProfile';
import { useCharlieLive } from './hooks/useCharlieLive';

type ExperienceFilter = 'all' | 'fashion' | 'volunteer';

export default function App() {
  const [lang, setLang] = useState<AppLang>('en');
  const [filter, setFilter] = useState<ExperienceFilter>('all');
  const [expandedRoleId, setExpandedRoleId] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | null>(null);

  const t = CHARLOTTE_PROFILE.copy[lang];

  const {
    status,
    isMuted,
    errorMessage,
    transcript,
    connect,
    disconnect,
    toggleMute,
    sendTextPrompt,
    clearTranscript,
    getAudioLevels,
  } = useCharlieLive();

  const filteredExperiences = CHARLOTTE_PROFILE.experiences.filter((item) =>
    filter === 'all' ? true : item.category === filter
  );

  const handleHeaderAction = () => {
    const studioEl = document.getElementById('assistant');
    studioEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    if (status === 'idle' || status === 'error') {
      void connect();
    }
  };

  const handleAskCharlieRole = (prompt: string) => {
    const studioEl = document.getElementById('assistant');
    studioEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    void sendTextPrompt(prompt);
  };

  const handleCopy = async (value: string, field: 'email' | 'phone') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 2000);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#3E2B24] flex flex-col">
      {/* Top Bar: 3-zone contract */}
      <header className="w-full border-b border-[#DDD0C8] bg-[#FAF7F2]/95 backdrop-blur-xs sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-6 sm:px-10 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            style={{ fontFamily: 'var(--font-display)' }}
            className="text-lg font-bold tracking-[0.16em] uppercase text-[#3E2B24] whitespace-nowrap shrink-0"
          >
            {CHARLOTTE_PROFILE.name}
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm text-[#6E5850]"
          >
            <a
              href="#assistant"
              className="hover:text-[#3E2B24] transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.assistant}
            </a>
            <a
              href="#experience"
              className="hover:text-[#3E2B24] transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.experience}
            </a>
            <a
              href="#education"
              className="hover:text-[#3E2B24] transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.background}
            </a>
            <a
              href="#cv"
              className="hover:text-[#3E2B24] transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.cv}
            </a>
            <a
              href="#contact"
              className="hover:text-[#3E2B24] transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.contact}
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleHeaderAction}
              className="px-4 py-2 rounded-lg bg-[#82655A] text-[#FAF7F2] text-xs font-medium hover:bg-[#6E5349] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {status === 'listening' || status === 'speaking'
                ? t.headerCtaActive
                : t.headerCtaIdle}
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Top Page Toolbar: App Language Switcher (EN / FR) */}
        <div className="max-w-6xl mx-auto px-6 sm:px-10 pt-6 flex items-center justify-end">
          <div
            role="group"
            aria-label="Select application language"
            className="inline-flex items-center gap-1 p-1 bg-[#F2ECE5] border border-[#DDD0C8] rounded-lg"
          >
            <button
              type="button"
              aria-pressed={lang === 'en'}
              onClick={() => setLang('en')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                lang === 'en'
                  ? 'bg-[#FAF7F2] text-[#3E2B24]'
                  : 'text-[#6E5850] hover:text-[#3E2B24]'
              }`}
            >
              English
            </button>
            <button
              type="button"
              aria-pressed={lang === 'fr'}
              onClick={() => setLang('fr')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                lang === 'fr'
                  ? 'bg-[#FAF7F2] text-[#3E2B24]'
                  : 'text-[#6E5850] hover:text-[#3E2B24]'
              }`}
            >
              Français
            </button>
          </div>
        </div>

        {/* Hero Split */}
        <section
          id="assistant"
          className="max-w-6xl mx-auto px-6 sm:px-10 pt-6 sm:pt-8 pb-12"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Typographic Anchor with Charlotte's Portrait (No email on first page) */}
            <div className="lg:col-span-6 flex flex-col justify-between py-2">
              <div>
                <div className="flex items-center gap-5">
                  <PortraitAvatar
                    src={CHARLOTTE_PROFILE.contact.portraitPath}
                    alt="Portrait of Charlotte Nonet"
                    sizeClass="w-20 h-20 sm:w-24 sm:h-24"
                    ringClass="border-2 border-[#FAF7F2] ring-2 ring-[#9A7B70]/45"
                  />
                  <div>
                    <p
                      style={{ fontFamily: 'var(--font-display)' }}
                      className="text-xs font-semibold tracking-[0.16em] uppercase text-[#82655A]"
                    >
                      {t.hero.locationTag}
                    </p>
                    <p
                      style={{ fontFamily: 'var(--font-display)' }}
                      className="mt-1 text-lg font-medium italic text-[#6E5850]"
                    >
                      {t.hero.greeting}
                    </p>
                  </div>
                </div>

                <h1
                  style={{ fontFamily: 'var(--font-display)' }}
                  className="mt-7 text-4xl sm:text-5xl lg:text-[3.4rem] font-bold text-[#3E2B24] leading-[1.06] tracking-[-0.02em] text-balance"
                >
                  {t.hero.headline}
                </h1>

                <p className="mt-5 text-base text-[#6E5850] leading-relaxed max-w-xl">
                  {t.hero.summary}
                </p>

                <div className="mt-5 p-4 rounded-xl bg-[#F2ECE5] border border-[#DDD0C8] max-w-xl">
                  <p
                    style={{ fontFamily: 'var(--font-display)' }}
                    className="text-base font-semibold italic text-[#82655A] leading-snug"
                  >
                    {t.hero.availability}.
                  </p>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-[#DDD0C8] space-y-5">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#6E5850]">
                  <span className="font-semibold text-[#3E2B24]">
                    {t.hero.charlieSpeaks}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>English</span>
                  <span aria-hidden="true">·</span>
                  <span>Français</span>
                  <span aria-hidden="true">·</span>
                  <span>Español</span>
                  <span aria-hidden="true">·</span>
                  <span>日本語</span>
                  <span aria-hidden="true">·</span>
                  <span>한국어</span>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <a
                    href="#cv"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#DDD0C8] bg-[#F2ECE5] text-sm font-medium text-[#3E2B24] hover:border-[#82655A] transition-colors whitespace-nowrap shrink-0"
                  >
                    <FileText className="w-4 h-4 text-[#82655A]" />
                    <span>{t.hero.cvAction}</span>
                  </a>

                  <a
                    href="#contact"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6E5850] hover:text-[#3E2B24] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>{t.hero.contactAction}</span>
                    <ArrowRight className="w-4 h-4 text-[#82655A]" />
                  </a>
                </div>
              </div>
            </div>

            {/* Right Interactive Live Voice Studio */}
            <div className="lg:col-span-6">
              <CharlieVoiceStudio
                lang={lang}
                status={status}
                isMuted={isMuted}
                errorMessage={errorMessage}
                transcript={transcript}
                onConnect={connect}
                onDisconnect={disconnect}
                onToggleMute={toggleMute}
                onSendText={sendTextPrompt}
                onClearTranscript={clearTranscript}
                getAudioLevels={getAudioLevels}
              />
            </div>
          </div>

          {/* Full-width 4-column summary band */}
          <div className="mt-12 p-6 sm:px-8 sm:py-7 rounded-2xl bg-[#F2ECE5] border border-[#DDD0C8] grid grid-cols-2 lg:grid-cols-4 gap-8">
            {t.stats.map((stat) => (
              <div key={stat.label}>
                <p
                  style={{ fontFamily: 'var(--font-display)' }}
                  className="text-xs font-semibold tracking-[0.12em] uppercase text-[#82655A]"
                >
                  {stat.label}
                </p>
                <p
                  style={{ fontFamily: 'var(--font-display)' }}
                  className="mt-1.5 text-lg font-semibold text-[#3E2B24] tabular-nums"
                >
                  {stat.value}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Experience Section: Editorial Story Cards */}
        <section
          id="experience"
          className="max-w-6xl mx-auto px-6 sm:px-10 py-14 sm:py-16 border-t border-[#DDD0C8]"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-8">
            <div>
              <p
                style={{ fontFamily: 'var(--font-display)' }}
                className="text-xs font-semibold tracking-[0.16em] uppercase text-[#82655A]"
              >
                {t.experience.eyebrow}
              </p>
              <h2
                style={{ fontFamily: 'var(--font-display)' }}
                className="mt-2 text-3xl sm:text-4xl font-bold tracking-[0.02em] text-[#3E2B24]"
              >
                {t.experience.title}
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Filter experience by category"
              className="inline-flex items-center gap-1 p-1 bg-[#F2ECE5] border border-[#DDD0C8] rounded-lg self-start sm:self-auto"
            >
              <button
                type="button"
                role="tab"
                aria-selected={filter === 'all'}
                onClick={() => setFilter('all')}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === 'all'
                    ? 'bg-[#FAF7F2] text-[#3E2B24]'
                    : 'text-[#6E5850] hover:text-[#3E2B24]'
                }`}
              >
                {t.experience.filters.all}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={filter === 'fashion'}
                onClick={() => setFilter('fashion')}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === 'fashion'
                    ? 'bg-[#FAF7F2] text-[#3E2B24]'
                    : 'text-[#6E5850] hover:text-[#3E2B24]'
                }`}
              >
                {t.experience.filters.fashion}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={filter === 'volunteer'}
                onClick={() => setFilter('volunteer')}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === 'volunteer'
                    ? 'bg-[#FAF7F2] text-[#3E2B24]'
                    : 'text-[#6E5850] hover:text-[#3E2B24]'
                }`}
              >
                {t.experience.filters.volunteer}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredExperiences.map((exp) => {
              const isExpanded = expandedRoleId === exp.id;
              return (
                <article
                  key={exp.id}
                  className="flex flex-col justify-between p-7 rounded-2xl bg-[#F2ECE5]/75 border border-[#DDD0C8]"
                >
                  <div>
                    <p className="text-xs text-[#6E5850] tabular-nums">
                      {exp.period}
                      <span aria-hidden="true" className="mx-2">
                        ·
                      </span>
                      {exp.location[lang]}
                    </p>
                    <h3
                      style={{ fontFamily: 'var(--font-display)' }}
                      className="mt-1.5 text-2xl font-bold tracking-[0.04em] uppercase text-[#3E2B24]"
                    >
                      {exp.company}
                    </h3>
                    <p
                      style={{ fontFamily: 'var(--font-display)' }}
                      className="mt-0.5 text-base italic font-medium text-[#82655A]"
                    >
                      {exp.role[lang]}
                    </p>

                    <p className="mt-4 text-sm text-[#3E2B24] leading-relaxed">
                      {exp.narrative[lang]}
                    </p>

                    <p className="mt-4 text-xs text-[#6E5850]">
                      {exp.focusAreas[lang].join(' · ')}
                    </p>

                    {isExpanded && (
                      <ul className="mt-5 pt-4 border-t border-[#DDD0C8] space-y-2 text-xs text-[#6E5850] leading-relaxed">
                        {exp.highlights[lang].map((point) => (
                          <li key={point} className="flex items-start gap-2.5">
                            <span
                              aria-hidden="true"
                              className="mt-1.5 w-1 h-1 rounded-full bg-[#9A7B70] shrink-0"
                            />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#DDD0C8] flex items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedRoleId(isExpanded ? null : exp.id)
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6E5850] hover:text-[#3E2B24] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>
                        {isExpanded
                          ? t.experience.lessDetails
                          : t.experience.viewMissions}
                      </span>
                      {isExpanded ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleAskCharlieRole(exp.charliePrompt[lang])
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#82655A] hover:text-[#3E2B24] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>{t.experience.askCharlie}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Background, Education & Capabilities */}
        <section
          id="education"
          className="max-w-6xl mx-auto px-6 sm:px-10 py-14 sm:py-16 border-t border-[#DDD0C8]"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Signature Cocoa-Taupe Arch Panel */}
            <div className="lg:col-span-5 bg-[#82655A] text-[#FAF7F2] rounded-t-[180px] rounded-b-2xl px-8 pt-12 pb-10">
              <div className="flex flex-col items-center text-center pb-6 border-b border-[#FAF7F2]/25">
                <PortraitAvatar
                  src={CHARLOTTE_PROFILE.contact.portraitPath}
                  alt="Charlotte Nonet"
                  sizeClass="w-28 h-28"
                  ringClass="border-4 border-[#FAF7F2]"
                />
                <p
                  style={{ fontFamily: 'var(--font-display)' }}
                  className="mt-5 text-xs font-semibold tracking-[0.18em] uppercase text-[#FAF7F2]/80"
                >
                  {t.background.archEyebrow}
                </p>
                <h2
                  style={{ fontFamily: 'var(--font-display)' }}
                  className="mt-1.5 text-2xl font-bold tracking-[0.06em] uppercase text-[#FAF7F2]"
                >
                  {t.background.archTitle}
                </h2>
              </div>

              <div className="mt-7 space-y-7">
                <div>
                  <h3
                    style={{ fontFamily: 'var(--font-display)' }}
                    className="text-xs font-semibold tracking-[0.14em] uppercase text-[#FAF7F2]/80 mb-3"
                  >
                    {t.background.languagesHeading}
                  </h3>
                  <ul className="space-y-2 text-sm text-[#FAF7F2]">
                    {CHARLOTTE_PROFILE.charlotteLanguages[lang].map((item) => (
                      <li
                        key={item.name}
                        className="flex items-center justify-between gap-4"
                      >
                        <span>{item.name}</span>
                        <span className="text-xs text-[#FAF7F2]/80">
                          {item.level}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3
                    style={{ fontFamily: 'var(--font-display)' }}
                    className="text-xs font-semibold tracking-[0.14em] uppercase text-[#FAF7F2]/80 mb-2"
                  >
                    {t.background.mindsetHeading}
                  </h3>
                  <p className="text-sm text-[#FAF7F2]/90 leading-relaxed">
                    {CHARLOTTE_PROFILE.interpersonal[lang].join(' · ')}
                  </p>
                </div>

                <div>
                  <h3
                    style={{ fontFamily: 'var(--font-display)' }}
                    className="text-xs font-semibold tracking-[0.14em] uppercase text-[#FAF7F2]/80 mb-2"
                  >
                    {t.background.interestsHeading}
                  </h3>
                  <p className="text-sm text-[#FAF7F2]/90">
                    {CHARLOTTE_PROFILE.interests[lang].join(' · ')}
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column: Education Story + 3 Competency Pillars */}
            <div className="lg:col-span-7 space-y-12 lg:pt-4">
              <div>
                <p
                  style={{ fontFamily: 'var(--font-display)' }}
                  className="text-xs font-semibold tracking-[0.16em] uppercase text-[#82655A]"
                >
                  {t.background.eduEyebrow}
                </p>
                <h2
                  style={{ fontFamily: 'var(--font-display)' }}
                  className="mt-2 text-3xl sm:text-4xl font-bold tracking-[0.02em] text-[#3E2B24]"
                >
                  {t.background.eduTitle}
                </h2>

                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {CHARLOTTE_PROFILE.education.map((edu) => (
                    <div
                      key={edu.id}
                      className="p-6 rounded-2xl bg-[#F2ECE5]/75 border border-[#DDD0C8]"
                    >
                      <p className="text-xs text-[#6E5850] tabular-nums">
                        {edu.period[lang]}
                        <span aria-hidden="true" className="mx-2">
                          ·
                        </span>
                        {edu.location[lang]}
                      </p>
                      <h3
                        style={{ fontFamily: 'var(--font-display)' }}
                        className="mt-2 text-xl font-bold text-[#3E2B24]"
                      >
                        {edu.institution}
                      </h3>
                      <p
                        style={{ fontFamily: 'var(--font-display)' }}
                        className="mt-0.5 text-sm italic font-semibold text-[#82655A]"
                      >
                        {edu.degree[lang]}
                      </p>
                      <p className="mt-3 text-xs text-[#6E5850] leading-relaxed">
                        {edu.description[lang]}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <p
                  style={{ fontFamily: 'var(--font-display)' }}
                  className="text-xs font-semibold tracking-[0.16em] uppercase text-[#82655A]"
                >
                  {t.background.pillarsEyebrow}
                </p>
                <h3
                  style={{ fontFamily: 'var(--font-display)' }}
                  className="mt-2 text-2xl font-bold text-[#3E2B24]"
                >
                  {t.background.pillarsTitle}
                </h3>

                <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-6">
                  {CHARLOTTE_PROFILE.pillars[lang].map((pillar) => (
                    <div
                      key={pillar.title}
                      className="pt-4 border-t border-[#DDD0C8]"
                    >
                      <h4
                        style={{ fontFamily: 'var(--font-display)' }}
                        className="text-sm font-bold text-[#3E2B24]"
                      >
                        {pillar.title}
                      </h4>
                      <ul className="mt-3 space-y-1.5 text-xs text-[#6E5850] leading-relaxed">
                        {pillar.items.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Dedicated CV Tab / Section */}
        <section
          id="cv"
          className="max-w-6xl mx-auto px-6 sm:px-10 py-14 sm:py-16 border-t border-[#DDD0C8]"
        >
          <InlineCvViewer
            pdfPath={CHARLOTTE_PROFILE.contact.cvPdfPath}
            lang={lang}
          />
        </section>

        {/* Dedicated Contact Section */}
        <section
          id="contact"
          className="max-w-6xl mx-auto px-6 sm:px-10 py-14 sm:py-16 border-t border-[#DDD0C8]"
        >
          <div className="p-8 sm:p-10 rounded-2xl bg-[#F2ECE5] border border-[#DDD0C8]">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#DDD0C8]">
              <div>
                <p
                  style={{ fontFamily: 'var(--font-display)' }}
                  className="text-xs font-semibold tracking-[0.16em] uppercase text-[#82655A]"
                >
                  {t.contactSection.eyebrow}
                </p>
                <h2
                  style={{ fontFamily: 'var(--font-display)' }}
                  className="mt-2 text-3xl sm:text-4xl font-bold tracking-[0.02em] text-[#3E2B24]"
                >
                  {t.contactSection.title}
                </h2>
                <p className="mt-2 text-sm text-[#6E5850] max-w-xl leading-relaxed">
                  {t.contactSection.subtitle}
                </p>
              </div>

              <a
                href="#cv"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#82655A] text-[#FAF7F2] text-xs font-medium hover:bg-[#6E5349] transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
              >
                <FileText className="w-4 h-4" />
                <span>{t.contactSection.cvButton}</span>
              </a>
            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Email */}
              <div className="p-5 rounded-xl bg-[#FAF7F2] border border-[#DDD0C8] flex flex-col justify-between gap-4">
                <div className="flex items-center justify-between gap-2">
                  <span
                    style={{ fontFamily: 'var(--font-display)' }}
                    className="text-xs font-semibold tracking-[0.12em] uppercase text-[#82655A]"
                  >
                    {t.contactSection.emailLabel}
                  </span>
                  <Mail className="w-4 h-4 text-[#82655A]" />
                </div>
                <a
                  href={`mailto:${CHARLOTTE_PROFILE.contact.email}`}
                  className="text-sm font-medium text-[#3E2B24] hover:text-[#82655A] transition-colors break-all"
                >
                  {CHARLOTTE_PROFILE.contact.email}
                </a>
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(CHARLOTTE_PROFILE.contact.email, 'email')
                  }
                  className="inline-flex items-center gap-1.5 text-xs text-[#6E5850] hover:text-[#3E2B24] transition-colors self-start cursor-pointer"
                >
                  {copiedField === 'email' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#82655A]" />
                      <span>{t.contactSection.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>{t.contactSection.copyAddress}</span>
                    </>
                  )}
                </button>
              </div>

              {/* Phone */}
              <div className="p-5 rounded-xl bg-[#FAF7F2] border border-[#DDD0C8] flex flex-col justify-between gap-4">
                <div className="flex items-center justify-between gap-2">
                  <span
                    style={{ fontFamily: 'var(--font-display)' }}
                    className="text-xs font-semibold tracking-[0.12em] uppercase text-[#82655A]"
                  >
                    {t.contactSection.phoneLabel}
                  </span>
                  <Phone className="w-4 h-4 text-[#82655A]" />
                </div>
                <a
                  href={CHARLOTTE_PROFILE.contact.phoneHref}
                  className="text-sm font-medium text-[#3E2B24] hover:text-[#82655A] transition-colors tabular-nums"
                >
                  {CHARLOTTE_PROFILE.contact.phone}
                </a>
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(CHARLOTTE_PROFILE.contact.phone, 'phone')
                  }
                  className="inline-flex items-center gap-1.5 text-xs text-[#6E5850] hover:text-[#3E2B24] transition-colors self-start cursor-pointer"
                >
                  {copiedField === 'phone' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#82655A]" />
                      <span>{t.contactSection.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>{t.contactSection.copyNumber}</span>
                    </>
                  )}
                </button>
              </div>

              {/* LinkedIn */}
              <div className="p-5 rounded-xl bg-[#FAF7F2] border border-[#DDD0C8] flex flex-col justify-between gap-4">
                <div className="flex items-center justify-between gap-2">
                  <span
                    style={{ fontFamily: 'var(--font-display)' }}
                    className="text-xs font-semibold tracking-[0.12em] uppercase text-[#82655A]"
                  >
                    {t.contactSection.linkedinLabel}
                  </span>
                  <Linkedin className="w-4 h-4 text-[#82655A]" />
                </div>
                <a
                  href={CHARLOTTE_PROFILE.contact.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-medium text-[#3E2B24] hover:text-[#82655A] transition-colors break-all"
                >
                  {CHARLOTTE_PROFILE.contact.linkedinDisplay}
                </a>
                <a
                  href={CHARLOTTE_PROFILE.contact.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-[#6E5850] hover:text-[#3E2B24] transition-colors self-start"
                >
                  <span>{t.contactSection.openProfile}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Minimal Footer */}
      <footer className="border-t border-[#DDD0C8] bg-[#FAF7F2]">
        <div className="max-w-6xl mx-auto px-6 sm:px-10 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6E5850]">
          <p className="flex items-center gap-2">
            <Globe className="w-3.5 h-3.5 text-[#82655A]" />
            <span>{t.footer.location}</span>
          </p>
          <p>{t.footer.powered}</p>
        </div>
      </footer>
    </div>
  );
}

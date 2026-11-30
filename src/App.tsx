import { useState } from 'react';
import { ArrowUpRight, FileText, Mail } from 'lucide-react';
import { CharlieVoiceStudio } from './components/CharlieVoiceStudio';
import { CvModal } from './components/CvModal';
import { CHARLOTTE_PROFILE } from './data/charlotteProfile';
import { useCharlieLive } from './hooks/useCharlieLive';

type ExperienceFilter = 'all' | 'fashion' | 'volunteer';

export default function App() {
  const [filter, setFilter] = useState<ExperienceFilter>('all');
  const [isCvOpen, setIsCvOpen] = useState(false);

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
              Voice Assistant
            </a>
            <a
              href="#experience"
              className="hover:text-[#3E2B24] transition-colors whitespace-nowrap shrink-0"
            >
              Experience
            </a>
            <a
              href="#education"
              className="hover:text-[#3E2B24] transition-colors whitespace-nowrap shrink-0"
            >
              Profile & Education
            </a>
            <a
              href="#contact"
              className="hover:text-[#3E2B24] transition-colors whitespace-nowrap shrink-0"
            >
              Contact
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleHeaderAction}
              className="px-4 py-2 rounded-lg bg-[#82655A] text-[#FAF7F2] text-xs font-medium hover:bg-[#6E5349] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {status === 'listening' || status === 'speaking'
                ? 'Charlie Active'
                : 'Speak with Charlie'}
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Split */}
        <section
          id="assistant"
          className="max-w-6xl mx-auto px-6 sm:px-10 pt-12 sm:pt-16 pb-12"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Typographic Anchor */}
            <div className="lg:col-span-6 flex flex-col justify-between py-2">
              <div>
                <p
                  style={{ fontFamily: 'var(--font-display)' }}
                  className="text-xs font-semibold tracking-[0.16em] uppercase text-[#82655A]"
                >
                  Paris, France
                  <span aria-hidden="true" className="mx-2">
                    ·
                  </span>
                  Master 2 Communication & Marketing
                </p>

                <h1
                  style={{ fontFamily: 'var(--font-display)' }}
                  className="mt-5 text-4xl sm:text-5xl lg:text-[3.5rem] font-bold text-[#3E2B24] leading-[1.06] tracking-[-0.02em] text-balance"
                >
                  Meet Charlie, Charlotte’s Voice Assistant.
                </h1>

                <p className="mt-6 text-base text-[#6E5850] leading-relaxed max-w-xl">
                  {CHARLOTTE_PROFILE.summary}
                </p>

                <p
                  style={{ fontFamily: 'var(--font-display)' }}
                  className="mt-4 text-base font-semibold italic text-[#82655A] leading-relaxed max-w-xl"
                >
                  {CHARLOTTE_PROFILE.availability}.
                </p>
              </div>

              <div className="mt-10 pt-6 border-t border-[#DDD0C8] space-y-5">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#6E5850]">
                  <span className="font-semibold text-[#3E2B24]">
                    Charlie speaks
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>English</span>
                  <span aria-hidden="true">·</span>
                  <span>Français</span>
                  <span aria-hidden="true">·</span>
                  <span>日本語</span>
                  <span aria-hidden="true">·</span>
                  <span>한국어</span>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setIsCvOpen(true)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#DDD0C8] bg-[#F2ECE5] text-sm font-medium text-[#3E2B24] hover:border-[#82655A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <FileText className="w-4 h-4 text-[#82655A]" />
                    <span>View CV (PDF)</span>
                  </button>

                  <a
                    href={`mailto:${CHARLOTTE_PROFILE.contact.email}`}
                    className="inline-flex items-center gap-1.5 text-sm text-[#6E5850] hover:text-[#3E2B24] transition-colors whitespace-nowrap shrink-0"
                  >
                    <Mail className="w-4 h-4 text-[#82655A]" />
                    <span>{CHARLOTTE_PROFILE.contact.email}</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Right Interactive Live Voice Studio */}
            <div className="lg:col-span-6">
              <CharlieVoiceStudio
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

          {/* Full-width 4-column summary strip */}
          <div className="mt-14 pt-8 border-t border-[#DDD0C8] grid grid-cols-2 lg:grid-cols-4 gap-8">
            {CHARLOTTE_PROFILE.stats.map((stat) => (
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

        {/* Experience Section with CV Timeline Motif */}
        <section
          id="experience"
          className="max-w-6xl mx-auto px-6 sm:px-10 py-14 sm:py-16 border-t border-[#DDD0C8]"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-8 border-b border-[#DDD0C8]">
            <div>
              <p
                style={{ fontFamily: 'var(--font-display)' }}
                className="text-xs font-semibold tracking-[0.16em] uppercase text-[#82655A]"
              >
                Curriculum Vitae
              </p>
              <h2
                style={{ fontFamily: 'var(--font-display)' }}
                className="mt-2 text-3xl sm:text-4xl font-bold tracking-[0.04em] uppercase text-[#3E2B24]"
              >
                Professional Experience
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
                All Roles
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
                Fashion & Premium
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
                Volunteering
              </button>
            </div>
          </div>

          <div className="mt-10 relative space-y-10 pl-7">
            {/* Vertical CV timeline line */}
            <div
              aria-hidden="true"
              className="absolute left-[4px] top-2 bottom-2 w-px bg-[#DDD0C8]"
            />

            {filteredExperiences.map((exp) => (
              <article
                key={exp.id}
                className="relative grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 pb-8 border-b border-[#DDD0C8]/70 last:border-b-0 last:pb-0"
              >
                {/* CV Timeline circular node */}
                <span
                  aria-hidden="true"
                  className="absolute -left-[27px] top-1.5 w-2.5 h-2.5 rounded-full bg-[#9A7B70]"
                />

                <div className="md:col-span-4">
                  <p className="text-xs text-[#6E5850] tabular-nums">
                    {exp.period}
                    <span aria-hidden="true" className="mx-2">
                      ·
                    </span>
                    {exp.location}
                  </p>
                  <h3
                    style={{ fontFamily: 'var(--font-display)' }}
                    className="mt-1.5 text-xl font-bold tracking-[0.06em] uppercase text-[#3E2B24]"
                  >
                    {exp.company}
                  </h3>
                  <p
                    style={{ fontFamily: 'var(--font-display)' }}
                    className="mt-0.5 text-base italic font-medium text-[#82655A]"
                  >
                    {exp.role}
                  </p>
                </div>

                <ul className="md:col-span-8 space-y-2 text-sm text-[#6E5850] leading-relaxed">
                  {exp.highlights.map((point) => (
                    <li key={point} className="flex items-start gap-3">
                      <span
                        aria-hidden="true"
                        className="mt-2 w-1 h-1 rounded-full bg-[#9A7B70] shrink-0"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        {/* CV Arch Dossier (Skills & Languages) + Education Timeline */}
        <section
          id="education"
          className="max-w-6xl mx-auto px-6 sm:px-10 py-14 sm:py-16 border-t border-[#DDD0C8]"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Signature Cocoa-Taupe Arch Panel mirroring Charlotte's CV */}
            <div className="lg:col-span-5 bg-[#82655A] text-[#FAF7F2] rounded-t-[140px] rounded-b-2xl px-8 pt-16 pb-10">
              <div className="text-center pb-6 border-b border-[#FAF7F2]/25">
                <p
                  style={{ fontFamily: 'var(--font-display)' }}
                  className="text-xs font-semibold tracking-[0.18em] uppercase text-[#FAF7F2]/80"
                >
                  Profile
                </p>
                <h2
                  style={{ fontFamily: 'var(--font-display)' }}
                  className="mt-2 text-2xl font-bold tracking-[0.12em] uppercase text-[#FAF7F2]"
                >
                  Skills & Languages
                </h2>
              </div>

              <div className="mt-8 space-y-8">
                <div>
                  <h3
                    style={{ fontFamily: 'var(--font-display)' }}
                    className="text-xs font-semibold tracking-[0.14em] uppercase text-[#FAF7F2]/85 mb-3"
                  >
                    Professional Skills
                  </h3>
                  <ul className="space-y-1.5 text-sm text-[#FAF7F2]">
                    {CHARLOTTE_PROFILE.skills.professional.map((skill) => (
                      <li key={skill}>{skill}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3
                    style={{ fontFamily: 'var(--font-display)' }}
                    className="text-xs font-semibold tracking-[0.14em] uppercase text-[#FAF7F2]/85 mb-3"
                  >
                    Software
                  </h3>
                  <ul className="space-y-1.5 text-sm text-[#FAF7F2]">
                    {CHARLOTTE_PROFILE.skills.software.map((tool) => (
                      <li key={tool}>{tool}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3
                    style={{ fontFamily: 'var(--font-display)' }}
                    className="text-xs font-semibold tracking-[0.14em] uppercase text-[#FAF7F2]/85 mb-3"
                  >
                    Languages (Charlotte)
                  </h3>
                  <ul className="space-y-2 text-sm text-[#FAF7F2]">
                    {CHARLOTTE_PROFILE.charlotteLanguages.map((lang) => (
                      <li
                        key={lang.name}
                        className="flex items-center justify-between gap-4"
                      >
                        <span>{lang.name}</span>
                        <span className="text-xs text-[#FAF7F2]/80">
                          {lang.level}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3
                    style={{ fontFamily: 'var(--font-display)' }}
                    className="text-xs font-semibold tracking-[0.14em] uppercase text-[#FAF7F2]/85 mb-2"
                  >
                    Interests
                  </h3>
                  <p className="text-sm text-[#FAF7F2]/90">
                    {CHARLOTTE_PROFILE.interests.join(' · ')}
                  </p>
                </div>
              </div>
            </div>

            {/* Education & Soft Skills Column */}
            <div className="lg:col-span-7 lg:pt-6">
              <p
                style={{ fontFamily: 'var(--font-display)' }}
                className="text-xs font-semibold tracking-[0.16em] uppercase text-[#82655A]"
              >
                Academic Background
              </p>
              <h2
                style={{ fontFamily: 'var(--font-display)' }}
                className="mt-2 text-3xl sm:text-4xl font-bold tracking-[0.04em] uppercase text-[#3E2B24]"
              >
                Education
              </h2>

              <div className="mt-8 relative space-y-8 pl-7">
                <div
                  aria-hidden="true"
                  className="absolute left-[4px] top-2 bottom-2 w-px bg-[#DDD0C8]"
                />
                {CHARLOTTE_PROFILE.education.map((edu) => (
                  <div
                    key={edu.id}
                    className="relative pb-6 border-b border-[#DDD0C8]/70 last:border-b-0 last:pb-0"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute -left-[27px] top-1.5 w-2.5 h-2.5 rounded-full bg-[#9A7B70]"
                    />
                    <p className="text-xs text-[#6E5850] tabular-nums">
                      {edu.period}
                      <span aria-hidden="true" className="mx-2">
                        ·
                      </span>
                      {edu.location}
                    </p>
                    <h3
                      style={{ fontFamily: 'var(--font-display)' }}
                      className="mt-1.5 text-xl font-bold tracking-[0.04em] uppercase text-[#3E2B24]"
                    >
                      {edu.institution}
                    </h3>
                    <p
                      style={{ fontFamily: 'var(--font-display)' }}
                      className="mt-1 text-base italic font-medium text-[#82655A]"
                    >
                      {edu.degree}
                    </p>
                    {edu.note && (
                      <p className="mt-1 text-xs text-[#6E5850]">{edu.note}</p>
                    )}
                  </div>
                ))}
              </div>

              <div className="mt-12 pt-8 border-t border-[#DDD0C8]">
                <h3
                  style={{ fontFamily: 'var(--font-display)' }}
                  className="text-xs font-semibold tracking-[0.16em] uppercase text-[#82655A]"
                >
                  Interpersonal Strengths
                </h3>
                <p className="mt-3 text-sm text-[#3E2B24] leading-relaxed">
                  {CHARLOTTE_PROFILE.skills.interpersonal.join(' · ')}
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Contact & Footer */}
      <footer
        id="contact"
        className="border-t border-[#DDD0C8] bg-[#F2ECE5]"
      >
        <div className="max-w-6xl mx-auto px-6 sm:px-10 py-12 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div>
            <p
              style={{ fontFamily: 'var(--font-display)' }}
              className="text-xl font-bold tracking-[0.14em] uppercase text-[#3E2B24]"
            >
              {CHARLOTTE_PROFILE.name}
            </p>
            <p className="mt-1 text-sm text-[#6E5850]">
              {CHARLOTTE_PROFILE.availability}
              <span aria-hidden="true" className="mx-2">
                ·
              </span>
              {CHARLOTTE_PROFILE.contact.location}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm">
            <a
              href={`mailto:${CHARLOTTE_PROFILE.contact.email}`}
              className="text-[#3E2B24] hover:text-[#82655A] transition-colors whitespace-nowrap shrink-0"
            >
              {CHARLOTTE_PROFILE.contact.email}
            </a>
            <a
              href={CHARLOTTE_PROFILE.contact.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[#3E2B24] hover:text-[#82655A] transition-colors whitespace-nowrap shrink-0"
            >
              <span>LinkedIn</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={() => setIsCvOpen(true)}
              className="text-[#82655A] font-semibold hover:text-[#3E2B24] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              View CV PDF
            </button>
          </div>
        </div>
      </footer>

      <CvModal
        isOpen={isCvOpen}
        onClose={() => setIsCvOpen(false)}
        pdfPath={CHARLOTTE_PROFILE.contact.cvPdfPath}
      />
    </div>
  );
}

import { useEffect } from 'react';
import { Download, X } from 'lucide-react';

interface CvModalProps {
  isOpen: boolean;
  onClose: () => void;
  pdfPath: string;
}

export function CvModal({ isOpen, onClose, pdfPath }: CvModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Charlotte Nonet Curriculum Vitae"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#3E2B24]/60 backdrop-blur-xs p-4 sm:p-8"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl h-[85vh] bg-[#FAF7F2] border border-[#DDD0C8] rounded-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#DDD0C8]">
          <div>
            <h3
              style={{ fontFamily: 'var(--font-display)' }}
              className="text-xl font-semibold tracking-[0.1em] uppercase text-[#3E2B24]"
            >
              Charlotte Nonet — Curriculum Vitae
            </h3>
            <p className="text-xs text-[#6E5850] mt-0.5">
              Master 2 Strategic Communication & Marketing · July 2027 Internship (Avail. April)
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <a
              href={pdfPath}
              download="CV_Charlotte_Nonet.pdf"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#82655A] text-[#FAF7F2] text-xs font-medium hover:bg-[#6E5349] transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close CV viewer"
              className="p-2 rounded-lg border border-[#DDD0C8] text-[#3E2B24] hover:border-[#82655A] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="flex-1 bg-[#F2ECE5]">
          <iframe
            src={pdfPath}
            title="Charlotte Nonet CV PDF"
            className="w-full h-full border-0"
          />
        </div>
      </div>
    </div>
  );
}

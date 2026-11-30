import { useEffect, useRef, useState } from 'react';
import { Download, ExternalLink, Loader2 } from 'lucide-react';

interface InlineCvViewerProps {
  pdfPath: string;
  lang: 'en' | 'fr';
}

export function InlineCvViewer({ pdfPath, lang }: InlineCvViewerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);

  const labels =
    lang === 'fr'
      ? {
          eyebrow: 'Dossier de candidature',
          title: 'Mon Curriculum Vitae',
          subtitle:
            'Consultez mon CV complet ci-dessous ou téléchargez la version PDF.',
          openPdf: 'Ouvrir le PDF',
          downloadPdf: 'Télécharger le PDF',
          saving: 'Enregistrement...',
          loadingText: 'Chargement du CV...',
          errorFallback:
            "L'aperçu du CV n'a pas pu s'afficher dans cette fenêtre.",
        }
      : {
          eyebrow: 'Official Dossier',
          title: 'Curriculum Vitae',
          subtitle:
            'Browse my complete CV directly below or save a copy in PDF format.',
          openPdf: 'Open PDF',
          downloadPdf: 'Download PDF',
          saving: 'Saving...',
          loadingText: 'Loading CV...',
          errorFallback: 'Unable to display CV preview in this window.',
        };

  useEffect(() => {
    let cancelled = false;

    const renderPdf = async () => {
      const container = containerRef.current;
      if (!container) return;

      setLoading(true);
      setError(null);
      container.innerHTML = '';

      try {
        const [pdfjsLib, workerModule] = await Promise.all([
          import('pdfjs-dist/legacy/build/pdf.mjs'),
          import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'),
        ]);
        pdfjsLib.GlobalWorkerOptions.workerSrc = workerModule.default;

        const response = await fetch(pdfPath);
        if (!response.ok) {
          throw new Error(`Unable to load CV (${response.status})`);
        }
        const buffer = await response.arrayBuffer();
        if (cancelled) return;

        const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
        if (cancelled) return;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const containerWidth = Math.max(container.clientWidth - 32, 300);

        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
          const page = await pdf.getPage(pageNum);
          if (cancelled) return;

          const baseViewport = page.getViewport({ scale: 1 });
          const targetWidth = Math.min(containerWidth, 780);
          const scale = targetWidth / baseViewport.width;
          const viewport = page.getViewport({ scale });

          const canvas = document.createElement('canvas');
          canvas.width = Math.floor(viewport.width * dpr);
          canvas.height = Math.floor(viewport.height * dpr);
          canvas.style.width = `${Math.floor(viewport.width)}px`;
          canvas.style.height = `${Math.floor(viewport.height)}px`;
          canvas.className =
            'mx-auto rounded-xl shadow-xs border border-[#DDD0C8] bg-white block';

          const ctx = canvas.getContext('2d');
          if (!ctx) continue;

          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          await page.render({
            canvasContext: ctx,
            canvas,
            viewport,
          }).promise;

          if (!cancelled) {
            container.appendChild(canvas);
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : labels.errorFallback
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void renderPdf();

    return () => {
      cancelled = true;
    };
  }, [pdfPath, labels.errorFallback]);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const response = await fetch(pdfPath);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = 'CV_Charlotte_Nonet.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    } catch {
      window.location.assign(pdfPath);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="rounded-2xl bg-[#F2ECE5] border border-[#DDD0C8] overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 px-6 sm:px-8 py-6 border-b border-[#DDD0C8]">
        <div>
          <p
            style={{ fontFamily: 'var(--font-display)' }}
            className="text-xs font-semibold tracking-[0.16em] uppercase text-[#82655A]"
          >
            {labels.eyebrow}
          </p>
          <h2
            style={{ fontFamily: 'var(--font-display)' }}
            className="mt-2 text-3xl sm:text-4xl font-bold tracking-[0.02em] text-[#3E2B24]"
          >
            {labels.title}
          </h2>
          <p className="mt-1.5 text-sm text-[#6E5850]">{labels.subtitle}</p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <a
            href={pdfPath}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-[#DDD0C8] bg-[#FAF7F2] text-[#3E2B24] text-xs font-medium hover:border-[#82655A] transition-colors whitespace-nowrap shrink-0"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>{labels.openPdf}</span>
          </a>
          <button
            type="button"
            disabled={downloading}
            onClick={handleDownload}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#82655A] text-[#FAF7F2] text-xs font-medium hover:bg-[#6E5349] transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{downloading ? labels.saving : labels.downloadPdf}</span>
          </button>
        </div>
      </div>

      <div className="p-6 sm:p-8 bg-[#FAF7F2]/60">
        {loading && (
          <div className="flex items-center justify-center gap-2.5 py-16 text-sm text-[#6E5850]">
            <Loader2 className="w-4 h-4 animate-spin text-[#82655A]" />
            <span>{labels.loadingText}</span>
          </div>
        )}

        {error && (
          <div className="max-w-md mx-auto my-8 p-6 rounded-xl bg-[#FAF7F2] border border-[#DDD0C8] text-center space-y-4">
            <p className="text-sm text-[#3E2B24]">{error}</p>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#82655A] text-[#FAF7F2] text-xs font-medium hover:bg-[#6E5349] transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{labels.downloadPdf}</span>
            </button>
          </div>
        )}

        <div ref={containerRef} className="space-y-6" />
      </div>
    </div>
  );
}

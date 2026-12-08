import React, { useEffect } from 'react';
import { X, ZoomIn } from 'lucide-react';

interface ImageLightboxProps {
  src: string | null;
  alt?: string;
  caption?: string;
  onClose: () => void;
}

export const ImageLightbox: React.FC<ImageLightboxProps> = ({
  src,
  alt,
  caption,
  onClose,
}) => {
  useEffect(() => {
    if (!src) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [src, onClose]);

  if (!src) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] max-w-4xl overflow-auto rounded-2xl bg-white p-4 shadow-2xl dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-slate-900/80 text-white hover:bg-slate-900"
          aria-label="Fechar ampliação"
        >
          <X className="h-5 w-5" />
        </button>
        <div className="rounded-xl bg-white p-3">
          <img
            src={src}
            alt={alt || 'Imagem da questão'}
            className="mx-auto max-h-[78vh] w-auto object-contain"
          />
        </div>
        {caption && (
          <p className="mt-2 text-center text-sm text-slate-600 dark:text-slate-300">
            {caption}
          </p>
        )}
      </div>
    </div>
  );
};

export const ZoomableExamImage: React.FC<{
  src: string;
  alt: string;
  caption?: string;
  onZoom: (src: string, alt: string, caption?: string) => void;
  compact?: boolean;
}> = ({ src, alt, caption, onZoom, compact = false }) => {
  const resolved = src.startsWith('http') || src.startsWith('./') || src.startsWith('/')
    ? src
    : `${import.meta.env.BASE_URL}${src}`;

  return (
    <figure className={`my-3 ${compact ? 'inline-block' : ''}`}>
      <div
        className="exam-image-frame group relative inline-block max-w-full cursor-zoom-in transition hover:ring-2 hover:ring-rose-500/50"
        onClick={() => onZoom(resolved, alt, caption)}
      >
        <img
          src={resolved}
          alt={alt}
          loading="lazy"
          className={`mx-auto h-auto max-w-full object-contain ${
            compact ? 'max-h-36' : 'max-h-[420px]'
          }`}
        />
        <span className="pointer-events-none absolute bottom-2 right-2 flex items-center gap-1 rounded-full bg-slate-900/75 px-2.5 py-1 text-xs font-medium text-white opacity-0 transition group-hover:opacity-100">
          <ZoomIn className="h-3.5 w-3.5" />
          Ampliar
        </span>
      </div>
      {caption && (
        <figcaption className="mt-1.5 text-xs italic text-slate-500 dark:text-slate-400">
          {caption}
        </figcaption>
      )}
    </figure>
  );
};

import { useState } from 'react';

interface PortraitAvatarProps {
  src: string;
  alt: string;
  sizeClass?: string;
  ringClass?: string;
}

export function PortraitAvatar({
  src,
  alt,
  sizeClass = 'w-24 h-24',
  ringClass = 'border-2 border-[#FAF7F2] ring-1 ring-[#9A7B70]/35',
}: PortraitAvatarProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`${sizeClass} ${ringClass} rounded-full bg-[#82655A] text-[#FAF7F2] flex items-center justify-center shrink-0 select-none`}
      >
        <span
          style={{ fontFamily: 'var(--font-display)' }}
          className="text-xl font-bold tracking-[0.12em]"
        >
          CN
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`${sizeClass} ${ringClass} rounded-full object-cover object-[50%_18%] bg-[#F2ECE5] shrink-0`}
    />
  );
}

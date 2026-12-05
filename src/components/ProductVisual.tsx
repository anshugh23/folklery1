import { useEffect, useState } from 'react';
import { JewelryCategory, MetalType } from '../types/jewelry';

interface ProductVisualProps {
  imageUrl: string;
  alt: string;
  category: JewelryCategory;
  metal: MetalType;
  focusClass?: string;
  className?: string;
}

export function ProductVisual({
  imageUrl,
  alt,
  category,
  metal,
  focusClass = 'object-center',
  className = '',
}: ProductVisualProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [imageUrl]);

  if (hasError || !imageUrl) {
    return (
      <div
        className={`relative flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#FAF8F4] via-[#F5F1E8] to-[#EDE5D2] p-6 text-center ${className}`}
      >
        <svg
          viewBox="0 0 80 80"
          className="h-14 w-14 text-[#8C6511]"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          {category === 'rings' && (
            <>
              <circle cx="40" cy="46" r="18" />
              <polygon points="40,16 48,26 40,32 32,26" />
            </>
          )}
          {category === 'chains' && (
            <>
              <path d="M18 24c0 18 10 32 22 32s22-14 22-32" />
              <circle cx="40" cy="56" r="5" />
            </>
          )}
          {category === 'bracelets' && (
            <>
              <ellipse cx="40" cy="40" rx="22" ry="15" />
              <ellipse cx="40" cy="40" rx="16" ry="10" />
            </>
          )}
          {category === 'earrings_nose_rings' && (
            <>
              <circle cx="30" cy="24" r="5" />
              <path d="M22 44c0-7 16-7 16 0l3 8H19l3-8z" />
              <circle cx="54" cy="40" r="11" />
            </>
          )}
          {category === 'sacred_statues' && (
            <>
              <circle cx="40" cy="36" r="24" />
              <path d="M40 16c6 8 6 16 0 24c-6-8-6-16 0-24z" />
              <path d="M24 58h32l-4 8H28l-4-8z" />
            </>
          )}
        </svg>
        <span className="mt-3 text-xs tracking-wide text-[#5C564B] capitalize">
          {metal} · {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={imageUrl}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`h-full w-full object-cover ${focusClass} ${className}`}
    />
  );
}

import React, { useState } from 'react';

interface CyberImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  overlayClassName?: string;
  loading?: 'eager' | 'lazy';
}

export const CyberImage: React.FC<CyberImageProps> = ({
  src,
  alt,
  className = '',
  imgClassName = 'w-full h-full object-cover',
  overlayClassName = 'bg-gradient-to-t from-[#17251F]/65 via-[#17251F]/15 to-transparent',
  loading = 'eager',
}) => {
  const [failed, setFailed] = useState(false);

  return (
    <div className={`relative overflow-hidden bg-[#1D2E26] ${className}`}>
      {!failed ? (
        <img
          src={src}
          alt={alt}
          loading={loading}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={imgClassName}
        />
      ) : (
        <div
          aria-label={alt}
          className="w-full h-full forest-grid-bg bg-gradient-to-br from-[#263B30] to-[#17251F]"
        />
      )}
      {overlayClassName && (
        <div className={`pointer-events-none absolute inset-0 ${overlayClassName}`} />
      )}
    </div>
  );
};

import { useState } from 'react';
import type { EditorialPlateType, Product } from '../types';

export function MonogramLogo({ size = 44, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="AS Monogram"
    >
      <rect
        x="4"
        y="4"
        width="72"
        height="72"
        stroke="#D4AF37"
        strokeWidth="1.2"
        strokeOpacity="0.5"
      />
      <polygon
        points="40,10 70,40 40,70 10,40"
        stroke="#D4AF37"
        strokeWidth="1"
        strokeOpacity="0.85"
      />
      {/* Geometric editorial A */}
      <path
        d="M23 53L34.5 24H37.5L49 53H44.4L41.8 46.2H30.2L27.6 53H23ZM31.5 42.4H40.5L36 30.6L31.5 42.4Z"
        fill="#D4AF37"
      />
      {/* Interlocking sculptural S */}
      <path
        d="M40.5 34.5C40.5 29.2 44.5 25.6 50.2 25.6C53.9 25.6 56.6 26.9 58.6 28.9L55.7 31.6C54.3 30.1 52.5 29.3 50.1 29.3C46.9 29.3 44.8 31.1 44.8 33.9C44.8 36.6 47.1 37.9 51 38.9C56.4 40.3 59.8 42.5 59.8 47.1C59.8 52.6 55.6 56.2 49.3 56.2C44.9 56.2 41.4 54.4 39.2 51.8L42.2 48.9C43.9 51 46.3 52.3 49.6 52.3C53.1 52.3 55.5 50.4 55.5 47.5C55.5 44.6 53.2 43.3 49.1 42.3C43.8 41 40.5 38.8 40.5 34.5Z"
        fill="#F8F8F8"
        fillOpacity="0.92"
      />
    </svg>
  );
}

function EditorialStudioPlate({ type, title }: { type: EditorialPlateType; title: string }) {
  return (
    <div className="relative h-full w-full overflow-hidden bg-gradient-to-br from-[#1C1C22] via-[#121216] to-[#0B0B0C] flex flex-col items-center justify-center p-6 select-none">
      {/* Subtle architectural frame */}
      <div className="absolute inset-4 border border-[#D4AF37]/20 pointer-events-none" />
      <div className="absolute inset-6 border border-white/[0.04] pointer-events-none" />

      {type === 'boski' && (
        <svg viewBox="0 0 220 140" className="w-48 h-32 mb-2 drop-shadow-2xl" fill="none">
          {/* Folded luxury silk-cotton box */}
          <path d="M35 88L110 56L185 88L110 120L35 88Z" fill="#23232A" stroke="#D4AF37" strokeWidth="1" strokeOpacity="0.55" />
          <path d="M35 88V104L110 134V120L35 88Z" fill="#18181D" stroke="#D4AF37" strokeWidth="0.8" strokeOpacity="0.35" />
          <path d="M185 88V104L110 134V120L185 88Z" fill="#121216" stroke="#D4AF37" strokeWidth="0.8" strokeOpacity="0.35" />
          {/* Draped Boski ivory-champagne textile folds */}
          <path d="M52 72C74 44 102 36 128 32C154 28 168 42 162 66C146 82 118 96 86 92C68 90 54 84 52 72Z" fill="url(#boskiGrad)" stroke="#E5C76B" strokeWidth="1" strokeOpacity="0.6" />
          <path d="M68 62C94 46 122 44 152 48" stroke="#0B0B0C" strokeOpacity="0.18" strokeWidth="1.5" />
          <path d="M74 75C102 60 128 62 148 64" stroke="#0B0B0C" strokeOpacity="0.15" strokeWidth="1.5" />
          {/* Brass button accents */}
          <circle cx="96" cy="90" r="3.5" fill="#D4AF37" />
          <circle cx="110" cy="96" r="3.5" fill="#E5C76B" />
          <circle cx="124" cy="90" r="3.5" fill="#D4AF37" />
          <defs>
            <linearGradient id="boskiGrad" x1="52" y1="30" x2="164" y2="96" gradientUnits="userSpaceOnUse">
              <stop stopColor="#F0E6CE" />
              <stop offset="0.55" stopColor="#D6C39B" />
              <stop offset="1" stopColor="#9C8558" />
            </linearGradient>
          </defs>
        </svg>
      )}

      {type === 'oxford' && (
        <svg viewBox="0 0 220 140" className="w-52 h-32 mb-2 drop-shadow-2xl" fill="none">
          {/* Pedestal shadow */}
          <ellipse cx="112" cy="112" rx="82" ry="11" fill="#000000" fillOpacity="0.55" />
          {/* Seamless wholecut Oxford silhouette */}
          <path
            d="M28 96C28 84 42 78 62 74C78 70 92 48 112 42C120 40 126 52 142 54C158 56 172 48 176 44C182 54 186 78 184 96C184 102 178 106 168 106H146V102H132V106H46C34 106 28 102 28 96Z"
            fill="url(#oxfordGrad)"
            stroke="#D4AF37"
            strokeWidth="1.1"
            strokeOpacity="0.65"
          />
          {/* Closed lacing eyelet line */}
          <path d="M98 52L124 68" stroke="#E5C76B" strokeWidth="1.4" strokeLinecap="round" strokeDasharray="3 3" />
          {/* Subtle mirror shine highlight */}
          <path d="M40 87C55 79 72 78 86 76" stroke="#F8F8F8" strokeOpacity="0.32" strokeWidth="2.5" strokeLinecap="round" />
          {/* Welt stitch line */}
          <path d="M32 98H182" stroke="#D4AF37" strokeOpacity="0.7" strokeWidth="1" strokeDasharray="2 3" />
          <defs>
            <linearGradient id="oxfordGrad" x1="35" y1="40" x2="180" y2="110" gradientUnits="userSpaceOnUse">
              <stop stopColor="#2A2A32" />
              <stop offset="0.5" stopColor="#141418" />
              <stop offset="1" stopColor="#09090B" />
            </linearGradient>
          </defs>
        </svg>
      )}

      {type === 'watch' && (
        <svg viewBox="0 0 220 140" className="w-48 h-32 mb-2 drop-shadow-2xl" fill="none">
          {/* Bridle belt arc */}
          <path
            d="M42 104C68 122 152 122 182 96"
            stroke="#1F1F26"
            strokeWidth="14"
            strokeLinecap="round"
          />
          <path
            d="M42 104C68 122 152 122 182 96"
            stroke="#D4AF37"
            strokeOpacity="0.35"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          {/* Watch strap */}
          <rect x="97" y="10" width="26" height="114" rx="3" fill="#18181D" stroke="#D4AF37" strokeOpacity="0.3" />
          {/* Watch bezel */}
          <circle cx="110" cy="64" r="34" fill="#101014" stroke="#D4AF37" strokeWidth="2.2" />
          <circle cx="110" cy="64" r="29" fill="#0B0B0C" stroke="#D4AF37" strokeOpacity="0.25" strokeWidth="0.8" />
          {/* Hour markers */}
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
            <line
              key={deg}
              x1="110"
              y1="38"
              x2="110"
              y2={deg % 90 === 0 ? '44' : '41'}
              stroke={deg % 90 === 0 ? '#E5C76B' : '#A1A1AA'}
              strokeWidth={deg % 90 === 0 ? '1.8' : '0.9'}
              transform={`rotate(${deg} 110 64)`}
            />
          ))}
          {/* Sub-dials */}
          <circle cx="98" cy="64" r="6" stroke="#D4AF37" strokeOpacity="0.4" strokeWidth="0.8" />
          <circle cx="122" cy="64" r="6" stroke="#D4AF37" strokeOpacity="0.4" strokeWidth="0.8" />
          {/* Watch hands */}
          <line x1="110" y1="64" x2="110" y2="48" stroke="#F8F8F8" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="110" y1="64" x2="124" y2="57" stroke="#D4AF37" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="110" cy="64" r="2.2" fill="#E5C76B" />
          {/* Crown */}
          <rect x="144" y="60" width="4" height="8" rx="1" fill="#D4AF37" />
        </svg>
      )}

      <p className="text-[11px] uppercase tracking-[0.26em] text-[#D4AF37]/80 font-medium text-center">
        Atelier Edition
      </p>
      <p className="mt-1 font-editorial text-sm text-[#F8F8F8]/70 text-center max-w-[180px] truncate">
        {title}
      </p>
    </div>
  );
}

export function ProductMedia({
  product,
  className = '',
}: {
  product: Product;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (product.imageUrl && !failed) {
    return (
      <img
        src={product.imageUrl}
        alt={product.title}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  return (
    <EditorialStudioPlate
      type={product.editorialPlate || 'oxford'}
      title={product.title}
    />
  );
}

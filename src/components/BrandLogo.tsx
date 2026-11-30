import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
  lightText?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false, lightText = false }) => {
  return (
    <div className="inline-flex items-center gap-3 shrink-0 select-none">
      {/* Original Islamic Emblem combining 8-pointed geometric star, mosque dome, Kaaba, crescent moon, and open Quran */}
      <svg
        width={compact ? 38 : 46}
        height={compact ? 38 : 46}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Outer 8-pointed Rub el Hizb geometric frame */}
        <rect
          x="13"
          y="13"
          width="38"
          height="38"
          rx="4"
          stroke="#B08D3B"
          strokeWidth="2"
          fill="#0E4D38"
        />
        <rect
          x="13"
          y="13"
          width="38"
          height="38"
          rx="4"
          transform="rotate(45 32 32)"
          stroke="#B08D3B"
          strokeWidth="2"
          fill="#0E4D38"
          fillOpacity="0.92"
        />
        {/* Inner Arch / Mosque Dome */}
        <path
          d="M21 40V30C21 23 26 19 32 16C38 19 43 23 43 30V40"
          stroke="#E7CFA0"
          strokeWidth="1.6"
          fill="#156B4E"
          fillOpacity="0.55"
        />
        {/* Crescent Moon above dome */}
        <path
          d="M34.5 11.2C32.2 11.4 30.5 13.3 30.7 15.6C30.9 17.6 32.5 19.2 34.5 19.4C33 19.9 31.2 19.6 30 18.4C28.4 16.8 28.4 14.2 30 12.6C31.2 11.4 33 11 34.5 11.2Z"
          fill="#E7CFA0"
        />
        {/* Holy Kaaba Silhouette in center */}
        <rect
          x="26"
          y="25"
          width="12"
          height="13"
          rx="1"
          fill="#121715"
          stroke="#D4AF5F"
          strokeWidth="1.3"
        />
        {/* Kiswah Gold Band */}
        <line x1="26" y1="29.2" x2="38" y2="29.2" stroke="#D4AF5F" strokeWidth="1.6" />
        {/* Open Quran pages at the base */}
        <path
          d="M19 44C23 42.2 28 42.5 32 45C36 42.5 41 42.2 45 44V48C41 46.2 36 46.5 32 49C28 46.5 23 46.2 19 48V44Z"
          fill="#FAF7F0"
          stroke="#B08D3B"
          strokeWidth="1.2"
        />
      </svg>

      {!compact && (
        <span
          className={`font-amiri text-xl sm:text-2xl font-bold tracking-normal whitespace-nowrap ${
            lightText
              ? 'text-[#FAF7F0]'
              : 'text-[#0E4D38] dark:text-[#E7CFA0]'
          }`}
        >
          الموسوعة الإسلامية الشاملة
        </span>
      )}
    </div>
  );
};

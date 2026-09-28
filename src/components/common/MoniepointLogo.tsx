import React from 'react';

interface MoniepointLogoProps {
  className?: string;
  variant?: 'blue' | 'white' | 'dark';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  customText?: string;
}

export const MoniepointLogo: React.FC<MoniepointLogoProps> = ({
  className = '',
  variant = 'blue',
  size = 'md',
  showText = true,
  customText,
}) => {
  const sizeMap = {
    sm: { icon: 28, text: 'text-lg', gap: 'gap-2' },
    md: { icon: 38, text: 'text-2xl', gap: 'gap-2.5' },
    lg: { icon: 48, text: 'text-3xl', gap: 'gap-3' },
    xl: { icon: 64, text: 'text-4xl', gap: 'gap-4' },
  };

  const currentSize = sizeMap[size];

  // Colors
  const textColor =
    variant === 'white'
      ? 'text-white'
      : variant === 'dark'
      ? 'text-[#102A72]'
      : 'text-[#0066FF]';

  const badgeBg =
    variant === 'white'
      ? 'bg-white'
      : variant === 'dark'
      ? 'bg-[#102A72]'
      : 'bg-[#0066FF]';

  const mColor =
    variant === 'white'
      ? '#0066FF'
      : '#FFFFFF';

  return (
    <div className={`inline-flex items-center ${currentSize.gap} ${className}`}>
      {/* Iconic M squircle badge */}
      <div
        style={{
          width: currentSize.icon,
          height: currentSize.icon,
          borderRadius: Math.round(currentSize.icon * 0.35),
        }}
        className={`flex items-center justify-center shrink-0 shadow-sm ${badgeBg} transition-transform`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ width: '60%', height: '60%' }}
        >
          <path
            d="M4.5 19V7.5L9.5 14L14.5 7.5V19H17.5V5H14.5L9.5 11.5L4.5 5H1.5V19H4.5Z"
            fill={mColor}
          />
        </svg>
      </div>

      {showText && (
        <span
          className={`font-black tracking-tight leading-none ${currentSize.text} ${textColor}`}
          style={{ fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif" }}
        >
          {customText || 'Moniepoint'}
        </span>
      )}
    </div>
  );
};

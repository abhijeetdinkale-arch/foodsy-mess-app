import React from 'react';

interface FoodsyLogoProps {
  onClick?: () => void;
  variant?: 'dark' | 'light';
}

export const FoodsyLogo: React.FC<FoodsyLogoProps> = ({
  onClick,
  variant = 'dark',
}) => {
  const isLight = variant === 'light';

  const content = (
    <span className="inline-flex items-center select-none">
      {isLight ? (
        <img
          src="/foodsy-logo-light.webp"
          alt="Foodsy"
          height={34}
          className="h-8 sm:h-9 w-auto object-contain select-none"
        />
      ) : (
        <>
          <img
            src="/foodsy-logo-brand.webp"
            alt="Foodsy"
            height={34}
            className="h-8 sm:h-9 w-auto object-contain select-none [html[data-theme='amoled']_&]:hidden"
          />
          <img
            src="/foodsy-logo-light.webp"
            alt="Foodsy"
            height={34}
            className="hidden h-8 sm:h-9 w-auto object-contain select-none [html[data-theme='amoled']_&]:block"
          />
        </>
      )}
    </span>
  );

  if (!onClick) {
    return content;
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Foodsy Home"
      className="group inline-flex items-center min-h-[44px] px-1 py-0.5 rounded-xl text-left focus:outline-none"
    >
      {content}
    </button>
  );
};

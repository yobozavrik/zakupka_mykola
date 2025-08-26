// src/components/CategoryCard.tsx
import React from "react";

type Props = {
  icon: string; // '/icons/vegetables.png' или '🍎'
  label: string;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
};

const isImagePath = (s: string) =>
  (/^(\/|https?:|data:)/i.test(s)) &&
  (/\.(png|jpe?g|svg|webp|avif)$/i.test(s) || s.startsWith("data:"));

function CategoryCardImpl({ icon, label, onClick, disabled, className }: Props) {
  const asImage = isImagePath(icon);

  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={[
        "w-full aspect-square rounded-xl bg-white shadow-sm",
        "p-3 flex items-center justify-center hover:shadow-md transition",
        "focus:outline-none focus:ring-2 focus:ring-blue-500/50",
        "disabled:opacity-60 disabled:cursor-not-allowed",
        className ?? ""
      ].join(" ")}
    >
      <figure className="flex flex-col items-center justify-center text-center select-none">
        <div className="mb-2 flex items-center justify-center">
          {asImage ? (
            <img
              src={icon}
              alt={label}
              loading="lazy"
              draggable={false}
              className="w-16 h-16 md:w-20 md:h-20 object-contain"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.visibility = "hidden";
              }}
            />
          ) : (
            <span className="text-4xl md:text-5xl leading-none">{icon}</span>
          )}
        </div>
        <figcaption className="text-sm md:text-base font-medium text-gray-800">
          {label}
        </figcaption>
      </figure>
    </button>
  );
}

export const CategoryCard = CategoryCardImpl;
export default CategoryCardImpl;

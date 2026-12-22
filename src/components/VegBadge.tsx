import React from "react";

export function VegBadge({ isVeg }: { isVeg: boolean }) {
  return (
    <span
      className={`inline-flex items-center justify-center h-4 w-4 rounded-[4px] border shrink-0 ${
        isVeg ? "border-[#239B69]" : "border-[#D94F3D]"
      }`}
      title={isVeg ? "Vegetarian" : "Non-Vegetarian"}
      aria-label={isVeg ? "Vegetarian" : "Non-Vegetarian"}
    >
      {isVeg ? (
        <span className="h-2 w-2 rounded-full bg-[#239B69]" />
      ) : (
        <span
          className="h-0 w-0 border-l-[4px] border-r-[4px] border-b-[7px] border-l-transparent border-r-transparent border-b-[#D94F3D]"
        />
      )}
    </span>
  );
}

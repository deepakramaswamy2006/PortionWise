"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Utensils } from "lucide-react";
import { cn } from "@/lib/utils";

interface FoodImageProps {
  src: string;
  alt: string;
  fallbackEmoji?: string;
  className?: string;
}

export function FoodImage({
  src,
  alt,
  fallbackEmoji = "🍲",
  className,
}: FoodImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center bg-[#FFF0E2] text-[#FC8019] select-none w-full h-full",
          className
        )}
        role="img"
        aria-label={alt}
      >
        <span className="text-3xl leading-none" aria-hidden="true">
          {fallbackEmoji}
        </span>
        <Utensils className="mt-1.5 h-3.5 w-3.5 opacity-60" />
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={600}
      height={600}
      onError={() => setHasError(true)}
      className={cn("object-cover w-full h-full", className)}
    />
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";

interface MoviePosterProps {
  title: string;
  year?: number;
  src?: string;
  className?: string;
  alt?: string;
  referrerPolicy?: React.HTMLAttributeReferrerPolicy;
  loading?: "lazy" | "eager";
}

// Simple, elegant, branded IMDb-styled fallback card SVG as data URL
const getFallbackPoster = (movieTitle: string, movieYear?: number) => {
  const displayTitle = movieTitle.replace(/\(web series\)/gi, "").trim();
  const formattedTitle = encodeURIComponent(displayTitle)
    .replace(/'/g, "%27")
    .replace(/"/g, "%22");
  
  return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="600" viewBox="0 0 400 600">
    <rect width="100%" height="100%" fill="%23141414"/>
    <rect x="15" y="15" width="370" height="570" rx="8" fill="none" stroke="%23f5c518" stroke-width="1.5" stroke-opacity="0.3"/>
    
    <!-- Film Reel Accent -->
    <path d="M 40 40 L 360 40 L 360 80 L 40 80 Z" fill="%231a1a1a"/>
    <path d="M 40 520 L 360 520 L 360 560 L 40 560 Z" fill="%231a1a1a"/>
    
    <!-- Film sprocket holes top -->
    <rect x="55" y="50" width="15" height="15" fill="%23f5c518" fill-opacity="0.7" rx="2"/>
    <rect x="95" y="50" width="15" height="15" fill="%23f5c518" fill-opacity="0.7" rx="2"/>
    <rect x="135" y="50" width="15" height="15" fill="%23f5c518" fill-opacity="0.7" rx="2"/>
    <rect x="175" y="50" width="15" height="15" fill="%23f5c518" fill-opacity="0.7" rx="2"/>
    <rect x="215" y="50" width="15" height="15" fill="%23f5c518" fill-opacity="0.7" rx="2"/>
    <rect x="255" y="50" width="15" height="15" fill="%23f5c518" fill-opacity="0.7" rx="2"/>
    <rect x="295" y="50" width="15" height="15" fill="%23f5c518" fill-opacity="0.7" rx="2"/>
    <rect x="335" y="50" width="15" height="15" fill="%23f5c518" fill-opacity="0.7" rx="2"/>

    <!-- Film sprocket holes bottom -->
    <rect x="55" y="530" width="15" height="15" fill="%23f5c518" fill-opacity="0.7" rx="2"/>
    <rect x="95" y="530" width="15" height="15" fill="%23f5c518" fill-opacity="0.7" rx="2"/>
    <rect x="135" y="530" width="15" height="15" fill="%23f5c518" fill-opacity="0.7" rx="2"/>
    <rect x="175" y="530" width="15" height="15" fill="%23f5c518" fill-opacity="0.7" rx="2"/>
    <rect x="215" y="530" width="15" height="15" fill="%23f5c518" fill-opacity="0.7" rx="2"/>
    <rect x="255" y="530" width="15" height="15" fill="%23f5c518" fill-opacity="0.7" rx="2"/>
    <rect x="295" y="530" width="15" height="15" fill="%23f5c518" fill-opacity="0.7" rx="2"/>
    <rect x="335" y="530" width="15" height="15" fill="%23f5c518" fill-opacity="0.7" rx="2"/>

    <!-- Central Icon/Graphics -->
    <g transform="translate(140, 160) scale(1.5)">
      <path d="M10 20 H70 V60 H10 Z" fill="none" stroke="%23f5c518" stroke-width="3" stroke-linejoin="round"/>
      <path d="M10 30 L70 30" stroke="%23f5c518" stroke-width="2"/>
      <path d="M25 20 L35 30 M45 20 L55 30" stroke="%23f5c518" stroke-width="2"/>
      <circle cx="40" cy="45" r="8" fill="none" stroke="%23f5c518" stroke-width="2"/>
    </g>

    <!-- Text Information with Title & Year -->
    <text x="200" y="325" fill="%23f5c518" font-family="system-ui, -apple-system, sans-serif" font-weight="900" font-size="22" text-anchor="middle" letter-spacing="1">IMDb DIRECT</text>
    
    <!-- We can use foreignObject for robust long title wrapping or keep it clean -->
    <foreignObject x="30" y="350" width="340" height="100">
      <div xmlns="http://www.w3.org/1999/xhtml" style="color: white; font-family: system-ui, -apple-system, sans-serif; font-weight: bold; font-size: 16px; text-align: center; line-height: 1.3; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical;">
        ${displayTitle}
      </div>
    </foreignObject>

    ${movieYear ? `<text x="200" y="470" fill="%238e8e93" font-family="system-ui, -apple-system, sans-serif" font-weight="bold" font-size="14" text-anchor="middle">(${movieYear})</text>` : ""}
    <text x="200" y="500" fill="%238e8e93" font-family="system-ui, -apple-system, sans-serif" font-style="italic" font-size="12" text-anchor="middle">Poster Not Available</text>
  </svg>`;
};

export default function MoviePoster({ title, year, src, className, alt, ...props }: MoviePosterProps) {
  const [currentSrc, setCurrentSrc] = useState<string>(src || getFallbackPoster(title, year));
  const [hasError, setHasError] = useState(!src);

  useEffect(() => {
    if (src) {
      setCurrentSrc(src);
      setHasError(false);
    } else {
      setCurrentSrc(getFallbackPoster(title, year));
      setHasError(true);
    }
  }, [src, title, year]);

  const handleError = () => {
    if (!hasError) {
      setHasError(true);
      setCurrentSrc(getFallbackPoster(title, year));
    }
  };

  return (
    <img
      src={currentSrc}
      alt={alt || title}
      onError={handleError}
      className={className}
      {...props}
    />
  );
}

/* eslint-disable @next/next/no-img-element */
"use client";

import { useState } from "react";
import clsx from "clsx";

export function ProductGallery({
  images,
  name,
}: {
  images: string[];
  name: string;
}) {
  const gallery = images.length ? images : [""];
  const [active, setActive] = useState(0);

  return (
    <div>
      <div className="product-media relative aspect-square border border-line">
        {gallery[active] ? (
          <img
            src={gallery[active]}
            alt={name}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <span className="display text-8xl text-stroke-acid">HI</span>
          </div>
        )}
        <span className="absolute top-4 left-4 z-10 inline-flex items-center gap-2 border border-line bg-paper/70 px-3 py-1.5 font-mono text-[8px] tracking-[0.14em] text-ink-soft uppercase backdrop-blur-md">
          <span className="size-1.5 rounded-full bg-acid pulse-dot" />
          Workshop verified
        </span>
        <span className="absolute right-4 bottom-4 z-10 font-mono text-[9px] tracking-[0.12em] text-ink-soft/70">
          {String(active + 1).padStart(2, "0")} /{" "}
          {String(gallery.length).padStart(2, "0")}
        </span>
      </div>

      {gallery.length > 1 ? (
        <div className="mt-3 flex gap-2 overflow-x-auto">
          {gallery.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() => setActive(index)}
              className={clsx(
                "relative aspect-square w-20 shrink-0 overflow-hidden border transition-colors",
                active === index
                  ? "border-acid"
                  : "border-line hover:border-line-strong",
              )}
              aria-label={`Show image ${index + 1}`}
              aria-pressed={active === index}
            >
              {image ? (
                <img
                  src={image}
                  alt=""
                  className="h-full w-full object-cover grayscale contrast-110"
                />
              ) : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

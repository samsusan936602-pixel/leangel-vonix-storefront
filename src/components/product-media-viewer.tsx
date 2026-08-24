"use client";

import Image from "next/image";
import { ArrowsOut, X } from "@phosphor-icons/react";
import React from "react";
import { useEffect, useRef, useState } from "react";

interface ProductMediaViewerProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  priority: boolean;
}

export function ProductMediaViewer({ src, alt, width, height, priority }: ProductMediaViewerProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    const focusableSelector = 'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])';
    const focusable = () => Array.from(dialogRef.current?.querySelectorAll<HTMLElement>(focusableSelector) ?? []);
    document.body.style.overflow = "hidden";
    dialogRef.current?.querySelector<HTMLElement>('[aria-label="Close larger product image"]')?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        return;
      }
      if (event.key !== "Tab") return;
      const elements = focusable();
      if (!elements.length) return;
      const first = elements[0];
      const last = elements.at(-1)!;
      if (!dialogRef.current?.contains(document.activeElement)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      triggerRef.current?.focus();
    };
  }, [open]);

  return <div className="product-media-viewer">
    <Image src={src} alt={alt} width={width} height={height} priority={priority} />
    <button
      ref={triggerRef}
      className="product-media-trigger"
      type="button"
      aria-label="View larger image"
      onClick={() => setOpen(true)}
    >
      <ArrowsOut aria-hidden="true" size={20} />
      <span>View larger image</span>
    </button>

    {open && <div
      className="product-media-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) setOpen(false);
      }}
    >
      <div
        ref={dialogRef}
        className="product-media-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="Larger product image"
      >
        <button
          className="product-media-close"
          type="button"
          aria-label="Close larger product image"
          onClick={() => setOpen(false)}
        >
          <X aria-hidden="true" size={26} />
        </button>
        <figure>
          <Image src={src} alt={alt} width={width} height={height} />
          {alt && <figcaption>{alt}</figcaption>}
        </figure>
      </div>
    </div>}
  </div>;
}

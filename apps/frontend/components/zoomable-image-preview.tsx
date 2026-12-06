"use client";

import Image from "next/image";
import { Minus, Plus, RotateCcw, X, ZoomIn } from "lucide-react";
import clsx from "clsx";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

const MIN_SCALE = 1;
const MAX_SCALE = 6;
const SCALE_STEP = 0.5;
const DOUBLE_CLICK_SCALE = 2.5;

function clampScale(value: number) {
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, value));
}

type ImageLightboxProps = {
  src: string;
  alt: string;
  onClose: () => void;
};

export function ImageLightbox({ src, alt, onClose }: ImageLightboxProps) {
  const [scale, setScale] = useState(MIN_SCALE);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragOrigin = useRef<{ pointerId: number; startX: number; startY: number; offsetX: number; offsetY: number } | null>(null);
  const [dragging, setDragging] = useState(false);

  const reset = useCallback(() => {
    setScale(MIN_SCALE);
    setOffset({ x: 0, y: 0 });
  }, []);

  const zoomBy = useCallback((delta: number) => {
    setScale((current) => {
      const next = clampScale(current + delta);
      if (next === MIN_SCALE) {
        setOffset({ x: 0, y: 0 });
      }
      return next;
    });
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onClose();
        return;
      }
      if (event.key === "+" || event.key === "=") {
        event.preventDefault();
        zoomBy(SCALE_STEP);
        return;
      }
      if (event.key === "-" || event.key === "_") {
        event.preventDefault();
        zoomBy(-SCALE_STEP);
        return;
      }
      if (event.key === "0") {
        event.preventDefault();
        reset();
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [onClose, reset, zoomBy]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) {
      return;
    }
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      zoomBy(event.deltaY < 0 ? SCALE_STEP : -SCALE_STEP);
    };
    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => stage.removeEventListener("wheel", onWheel);
  }, [zoomBy]);

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (scale <= MIN_SCALE) {
      return;
    }
    dragOrigin.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      offsetX: offset.x,
      offsetY: offset.y,
    };
    setDragging(true);
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const origin = dragOrigin.current;
    if (!origin || origin.pointerId !== event.pointerId) {
      return;
    }
    setOffset({
      x: origin.offsetX + (event.clientX - origin.startX),
      y: origin.offsetY + (event.clientY - origin.startY),
    });
  };

  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (dragOrigin.current?.pointerId !== event.pointerId) {
      return;
    }
    dragOrigin.current = null;
    setDragging(false);
    event.currentTarget.releasePointerCapture?.(event.pointerId);
  };

  if (typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/90"
      role="dialog"
      aria-modal="true"
      aria-label={alt}
      onClick={onClose}
    >
      <div className="absolute right-3 top-3 z-10 flex items-center gap-1 rounded-xl bg-white/10 p-1 backdrop-blur" onClick={(event) => event.stopPropagation()}>
        <button
          type="button"
          onClick={() => zoomBy(-SCALE_STEP)}
          disabled={scale <= MIN_SCALE}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-white hover:bg-white/20 disabled:opacity-40 disabled:hover:bg-transparent"
          aria-label="縮小"
        >
          <Minus className="h-4 w-4" />
        </button>
        <span className="min-w-12 text-center text-xs tabular-nums text-white/80">{Math.round(scale * 100)}%</span>
        <button
          type="button"
          onClick={() => zoomBy(SCALE_STEP)}
          disabled={scale >= MAX_SCALE}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-white hover:bg-white/20 disabled:opacity-40 disabled:hover:bg-transparent"
          aria-label="放大"
        >
          <Plus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={reset}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-white hover:bg-white/20"
          aria-label="重設縮放"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-white hover:bg-white/20"
          aria-label="關閉放大檢視"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div
        ref={stageRef}
        className="flex h-full w-full items-center justify-center overflow-hidden"
        onClick={(event) => event.stopPropagation()}
        onDoubleClick={() => (scale > MIN_SCALE ? reset() : setScale(DOUBLE_CLICK_SCALE))}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        style={{ cursor: scale > MIN_SCALE ? (dragging ? "grabbing" : "grab") : "zoom-in" }}
      >
        <Image
          src={src}
          alt={alt}
          width={2400}
          height={2400}
          unoptimized
          draggable={false}
          className="max-h-[92vh] max-w-[96vw] select-none object-contain"
          style={{
            transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
            transition: dragging ? "none" : "transform 120ms ease-out",
          }}
        />
      </div>

      <p className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 text-center text-xs text-white/60">
        滾輪或 +/- 縮放、雙擊切換、拖曳平移、Esc 關閉
      </p>
    </div>,
    document.body
  );
}

type ZoomableImagePreviewProps = {
  src: string | null;
  alt: string;
  /** Classes for the preview frame (sizing, rounding, background). */
  className?: string;
  /** Classes for the inline preview image. */
  imageClassName?: string;
  /** Rendered inside the frame while no image URL is available. */
  placeholder?: ReactNode;
  /**
   * "fill" stretches the image across a sized, relatively positioned frame.
   * "natural" keeps the image's own aspect ratio in the page flow.
   */
  layout?: "fill" | "natural";
  /** Natural layout only: intrinsic size hint handed to next/image. */
  naturalSize?: number;
  /** Size of the zoom hint, or "none" where the frame is too small for one. */
  affordance?: "default" | "compact" | "none";
  onImageError?: () => void;
};

const AFFORDANCE_CLASS = {
  default: "bottom-2 right-2 h-8 w-8",
  compact: "bottom-1 right-1 h-6 w-6",
} as const;

export function ZoomableImagePreview({
  src,
  alt,
  className,
  imageClassName,
  placeholder,
  layout = "fill",
  naturalSize = 1600,
  affordance = "default",
  onImageError,
}: ZoomableImagePreviewProps) {
  const [zoomOpen, setZoomOpen] = useState(false);

  if (!src) {
    return <div className={className}>{placeholder}</div>;
  }

  const isNatural = layout === "natural";

  return (
    <>
      <div className={className}>
        <button
          type="button"
          onClick={() => setZoomOpen(true)}
          className={clsx(
            "group cursor-zoom-in",
            isNatural ? "relative block w-full" : "absolute inset-0 h-full w-full"
          )}
          aria-label={`放大檢視 ${alt}`}
        >
          {isNatural ? (
            <Image
              src={src}
              alt={alt}
              width={naturalSize}
              height={naturalSize}
              unoptimized
              className={imageClassName ?? "h-auto w-full"}
              onError={onImageError}
            />
          ) : (
            <Image
              src={src}
              alt={alt}
              fill
              unoptimized
              className={imageClassName ?? "object-contain"}
              onError={onImageError}
            />
          )}
          {affordance !== "none" ? (
            <span
              data-testid="zoom-affordance"
              className={clsx(
                "pointer-events-none absolute inline-flex items-center justify-center rounded-lg bg-zinc-900/70 text-white shadow-sm ring-1 ring-white/20 backdrop-blur transition group-hover:bg-zinc-900 group-focus-visible:bg-zinc-900",
                AFFORDANCE_CLASS[affordance]
              )}
            >
              <ZoomIn className={affordance === "compact" ? "h-3.5 w-3.5" : "h-4 w-4"} />
            </span>
          ) : null}
        </button>
      </div>
      {zoomOpen ? <ImageLightbox src={src} alt={alt} onClose={() => setZoomOpen(false)} /> : null}
    </>
  );
}

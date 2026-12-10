import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Check,
  ImageOff,
  Loader2,
  Monitor,
  Move,
  RotateCcw,
  Smartphone,
  Upload,
  ZoomIn,
} from 'lucide-react';
import { baseProfile, type AvatarPosition } from '../../data/profile';
import { sanitizeHref, type PortfolioOverrides } from '../../data/overrides';
import { ConfirmActionButton, Field, fileToBase64, INPUT_CLASS } from './AdminPrimitives';

interface PhotoManagerCardProps {
  overrides: PortfolioOverrides;
  onChange: (next: PortfolioOverrides) => void;
  onUploadPhoto: (base64Jpeg: string, position: AvatarPosition) => Promise<void>;
  onRemovePhoto: () => Promise<void>;
  isBusy: boolean;
}

const DEFAULT_POS: AvatarPosition = { x: 50, y: 20, zoom: 1 };

export const PhotoManagerCard: React.FC<PhotoManagerCardProps> = ({
  overrides,
  onChange,
  onUploadPhoto,
  onRemovePhoto,
  isBusy,
}) => {
  const currentUrl =
    overrides.profile?.avatarUrl !== undefined
      ? overrides.profile.avatarUrl
      : baseProfile.avatarUrl;
  const savedPos: AvatarPosition = overrides.profile?.avatarPosition || DEFAULT_POS;

  const [draftObjectUrl, setDraftObjectUrl] = useState<string | null>(null);
  const [loadedImage, setLoadedImage] = useState<HTMLImageElement | null>(null);
  const [pos, setPos] = useState<AvatarPosition>(savedPos);
  const [compressedStats, setCompressedStats] = useState<{
    width: number;
    height: number;
    kb: number;
    base64: string;
  } | null>(null);
  const [cropError, setCropError] = useState<string | null>(null);

  const dragStateRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(
    null,
  );

  useEffect(() => {
    setPos(overrides.profile?.avatarPosition || DEFAULT_POS);
  }, [overrides.profile?.avatarPosition]);

  useEffect(() => {
    return () => {
      if (draftObjectUrl) URL.revokeObjectURL(draftObjectUrl);
    };
  }, [draftObjectUrl]);

  // Render 800x800 cropped & compressed JPEG when image or crop controls change
  useEffect(() => {
    if (!loadedImage) {
      setCompressedStats(null);
      return;
    }

    const size = 800;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const iw = loadedImage.naturalWidth || loadedImage.width;
    const ih = loadedImage.naturalHeight || loadedImage.height;
    const baseScale = Math.max(size / iw, size / ih);
    const scale = baseScale * pos.zoom;
    const drawW = iw * scale;
    const drawH = ih * scale;
    const extraX = Math.max(0, drawW - size);
    const extraY = Math.max(0, drawH - size);
    const dx = -(extraX * (pos.x / 100));
    const dy = -(extraY * (pos.y / 100));

    ctx.fillStyle = '#0D1A14';
    ctx.fillRect(0, 0, size, size);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(loadedImage, dx, dy, drawW, drawH);

    canvas.toBlob(
      async (blob) => {
        if (!blob) return;
        const base64 = await fileToBase64(blob);
        setCompressedStats({
          width: size,
          height: size,
          kb: Math.round(blob.size / 1024),
          base64,
        });
      },
      'image/jpeg',
      0.86,
    );
  }, [loadedImage, pos]);

  const handleSelectFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setCropError(null);

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setCropError('Please upload a JPG, PNG, or WebP portrait photo (SVG blocked for security).');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setCropError('Selected file exceeds 10 MB pre-compression limit.');
      return;
    }

    if (draftObjectUrl) URL.revokeObjectURL(draftObjectUrl);
    const nextUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      setDraftObjectUrl(nextUrl);
      setLoadedImage(img);
      setPos({ x: 50, y: 20, zoom: 1 });
    };
    img.onerror = () => {
      URL.revokeObjectURL(nextUrl);
      setCropError('Unable to decode image file.');
    };
    img.src = nextUrl;
  };

  const applyPosToDraftOverrides = (nextPos: AvatarPosition) => {
    setPos(nextPos);
    if (!loadedImage) {
      onChange({
        ...overrides,
        profile: {
          ...overrides.profile,
          avatarPosition: nextPos,
        },
      });
    }
  };

  const safeCurrentUrl = sanitizeHref(currentUrl);
  const activePreviewUrl = draftObjectUrl || safeCurrentUrl || null;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!activePreviewUrl) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: pos.x,
      origY: pos.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current) return;
    const dx = e.clientX - dragStateRef.current.startX;
    const dy = e.clientY - dragStateRef.current.startY;
    const nextPos: AvatarPosition = {
      ...pos,
      x: Math.max(0, Math.min(100, Math.round(dragStateRef.current.origX - dx * 0.35))),
      y: Math.max(0, Math.min(100, Math.round(dragStateRef.current.origY - dy * 0.35))),
    };
    applyPosToDraftOverrides(nextPos);
  };

  const handlePointerUp = () => {
    dragStateRef.current = null;
  };

  return (
    <div className="rounded-2xl border border-[var(--color-border-emerald)] bg-[var(--color-section-bg)] p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-mint)] text-[var(--color-primary)]">
            <Camera className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-sm font-bold text-[var(--color-text)]">
              Profile Photo &amp; Portrait Crop Manager
            </h3>
            <p className="text-xs text-[var(--color-text-muted)]">
              Crops to square 800×800px JPEG (~80–160 KB), verifies binary signature, commits cleanly to GitHub CDN.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[var(--color-button)] px-4 py-2 text-xs font-semibold text-white shadow-[var(--shadow-xs)] focus-within:ring-2 focus-within:ring-[var(--color-primary)] focus-within:ring-offset-2 hover:bg-[var(--color-button-hover)]">
            <Upload className="h-3.5 w-3.5" />
            <span>{currentUrl ? 'Replace Photo' : 'Choose Photo'}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleSelectFile}
              className="sr-only"
            />
          </label>
          {currentUrl && (
            <ConfirmActionButton
              label="Remove Photo"
              confirmLabel="Confirm Remove?"
              disabled={isBusy}
              icon={<ImageOff className="h-3 w-3" />}
              onConfirm={async () => {
                setDraftObjectUrl(null);
                setLoadedImage(null);
                await onRemovePhoto();
              }}
            />
          )}
        </div>
      </div>

      {cropError && (
        <div className="rounded-xl border border-red-300 bg-red-50/90 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300">
          {cropError}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Interactive Crop / Pan Editor */}
        <div className="space-y-4 lg:col-span-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[var(--color-text-secondary)]">
            <span className="inline-flex items-center gap-1.5">
              <Move className="h-3.5 w-3.5 text-[var(--color-primary)]" />
              <span>Drag frame or use sliders</span>
            </span>
            <button
              type="button"
              onClick={() => applyPosToDraftOverrides(DEFAULT_POS)}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--color-primary)] hover:underline"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset framing</span>
            </button>
          </div>

          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className={`relative mx-auto aspect-square w-full max-w-[260px] overflow-hidden rounded-[2rem] border-2 border-dashed border-[var(--color-border-emerald)] bg-[var(--color-surface)] ${
              activePreviewUrl ? 'cursor-grab active:cursor-grabbing' : ''
            }`}
          >
            {activePreviewUrl ? (
              <img
                src={activePreviewUrl}
                alt="Portrait crop preview"
                draggable={false}
                style={{
                  objectPosition: `${pos.x}% ${pos.y}%`,
                  transform: pos.zoom !== 1 ? `scale(${pos.zoom})` : undefined,
                  transformOrigin: `${pos.x}% ${pos.y}%`,
                }}
                className="h-full w-full object-cover select-none"
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center p-6 text-center">
                <Camera className="h-8 w-8 text-[var(--color-text-muted)]" />
                <p className="mt-2 text-xs font-semibold text-[var(--color-text)]">
                  Abstract Developer Canvas Active
                </p>
                <p className="mt-1 text-[11px] text-[var(--color-text-muted)]">
                  Choose a JPG, PNG, or WebP portrait above to crop &amp; publish.
                </p>
              </div>
            )}
          </div>

          <div className="space-y-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3.5 text-xs">
            <div>
              <div className="mb-1 flex justify-between font-medium text-[var(--color-text-secondary)]">
                <span className="inline-flex items-center gap-1">
                  <ZoomIn className="h-3 w-3 text-[var(--color-primary)]" /> Zoom
                </span>
                <span className="font-mono">{pos.zoom.toFixed(2)}×</span>
              </div>
              <input
                type="range"
                aria-label="Portrait zoom"
                min={1}
                max={2.2}
                step={0.05}
                value={pos.zoom}
                onChange={(e) =>
                  applyPosToDraftOverrides({ ...pos, zoom: Number(e.target.value) })
                }
                className="w-full accent-[var(--color-primary)]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="mb-1 flex justify-between text-[11px] text-[var(--color-text-muted)]">
                  <span>Horizontal (X)</span>
                  <span className="font-mono">{pos.x}%</span>
                </div>
                <input
                  type="range"
                  aria-label="Portrait horizontal position (X)"
                  min={0}
                  max={100}
                  value={pos.x}
                  onChange={(e) =>
                    applyPosToDraftOverrides({ ...pos, x: Number(e.target.value) })
                  }
                  className="w-full accent-[var(--color-primary)]"
                />
              </div>
              <div>
                <div className="mb-1 flex justify-between text-[11px] text-[var(--color-text-muted)]">
                  <span>Vertical (Y)</span>
                  <span className="font-mono">{pos.y}%</span>
                </div>
                <input
                  type="range"
                  aria-label="Portrait vertical position (Y)"
                  min={0}
                  max={100}
                  value={pos.y}
                  onChange={(e) =>
                    applyPosToDraftOverrides({ ...pos, y: Number(e.target.value) })
                  }
                  className="w-full accent-[var(--color-primary)]"
                />
              </div>
            </div>
          </div>

          {loadedImage && compressedStats && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--color-border-emerald)] bg-[var(--color-mint-soft)] px-3.5 py-2.5 text-xs">
              <span className="font-medium text-[var(--color-primary)]">
                Ready: {compressedStats.width}×{compressedStats.height}px JPEG ({compressedStats.kb} KB)
              </span>
              <button
                type="button"
                disabled={isBusy}
                onClick={async () => {
                  await onUploadPhoto(compressedStats.base64, pos);
                  setDraftObjectUrl(null);
                  setLoadedImage(null);
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-button)] px-4 py-1.5 font-semibold text-white hover:bg-[var(--color-button-hover)] disabled:opacity-60"
              >
                {isBusy ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Check className="h-3.5 w-3.5" />
                )}
                <span>Upload &amp; Publish Photo</span>
              </button>
            </div>
          )}
        </div>

        {/* Desktop & Mobile Live Hero Preview + Direct URL */}
        <div className="space-y-4 lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-2">
            {/* Desktop Mockup */}
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
              <div className="mb-3 flex items-center gap-1.5 text-[11px] font-semibold text-[var(--color-text-muted)]">
                <Monitor className="h-3.5 w-3.5 text-[var(--color-primary)]" />
                <span>Desktop Hero Preview</span>
              </div>
              <div className="flex items-center gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-section-bg)] p-3">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="text-[10px] font-semibold text-[var(--color-primary)]">
                    Hello, I&apos;m
                  </div>
                  <div className="truncate text-sm font-extrabold text-[var(--color-text)]">
                    {overrides.profile?.name || baseProfile.name}
                  </div>
                  <div className="truncate text-[10px] text-[var(--color-text-muted)]">
                    {overrides.profile?.headline || baseProfile.headline}
                  </div>
                </div>
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 border-white bg-[var(--color-mint)] shadow-sm">
                  {activePreviewUrl ? (
                    <img
                      src={activePreviewUrl}
                      alt="Desktop portrait preview"
                      style={{
                        objectPosition: `${pos.x}% ${pos.y}%`,
                        transform: !loadedImage && pos.zoom !== 1 ? `scale(${pos.zoom})` : undefined,
                      }}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center font-mono text-[10px] font-bold text-[var(--color-primary)]">
                      &lt;/&gt;
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Mobile Mockup */}
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
              <div className="mb-3 flex items-center gap-1.5 text-[11px] font-semibold text-[var(--color-text-muted)]">
                <Smartphone className="h-3.5 w-3.5 text-[var(--color-primary)]" />
                <span>Mobile &amp; About Frame</span>
              </div>
              <div className="flex flex-col items-center rounded-xl border border-[var(--color-border)] bg-[var(--color-section-bg)] p-3 text-center">
                <div className="h-16 w-16 overflow-hidden rounded-2xl border-2 border-white bg-[var(--color-mint)] shadow-sm">
                  {activePreviewUrl ? (
                    <img
                      src={activePreviewUrl}
                      alt="Mobile portrait preview"
                      style={{
                        objectPosition: `${pos.x}% ${pos.y}%`,
                        transform: !loadedImage && pos.zoom !== 1 ? `scale(${pos.zoom})` : undefined,
                      }}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center font-mono text-[10px] font-bold text-[var(--color-primary)]">
                      ajij.ts
                    </div>
                  )}
                </div>
                <div className="mt-2 text-xs font-bold text-[var(--color-text)]">
                  {overrides.profile?.name || baseProfile.name}
                </div>
              </div>
            </div>
          </div>

          <Field
            label="Active Portrait Path / URL"
            hint="Leave blank to display Abstract Developer Canvas"
          >
            <input
              type="text"
              value={currentUrl || ''}
              onChange={(e) =>
                onChange({
                  ...overrides,
                  profile: {
                    ...overrides.profile,
                    avatarUrl: e.target.value.trim() || null,
                  },
                })
              }
              placeholder="/assets/ajij-portrait.jpg or https://..."
              className={INPUT_CLASS}
            />
          </Field>
        </div>
      </div>
    </div>
  );
};

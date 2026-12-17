import { Image as ImageIcon } from 'lucide-react';
import React, { useRef, useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { FormError } from '../../../components/ui/FormError';

interface CropPhotoModalProps {
  imageSrc: string;
  onCancel: () => void;
  onSave: (croppedDataUrl: string) => void;
}

export function CropPhotoModal({ imageSrc, onCancel, onSave }: CropPhotoModalProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1.2);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [cropError, setCropError] = useState<string | undefined>();
  const [dimensionWarning, setDimensionWarning] = useState<string | undefined>();
  const [isSaving, setIsSaving] = useState(false);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setDragging(true);
    setDragStart({ x: e.clientX - offset.x, y: e.clientY - offset.y });
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    const maxOffset = 140 * zoom;
    const nextX = Math.max(-maxOffset, Math.min(maxOffset, e.clientX - dragStart.x));
    const nextY = Math.max(-maxOffset, Math.min(maxOffset, e.clientY - dragStart.y));
    setOffset({ x: nextX, y: nextY });
  };

  const handlePointerUp = () => {
    setDragging(false);
  };

  const handleSave = () => {
    const img = imgRef.current;
    if (!img || !img.complete || img.naturalWidth === 0) {
      setCropError('Upload failed. Please try selecting your photo again.');
      return;
    }

    setIsSaving(true);
    try {
      const outputSize = 360;
      const canvas = document.createElement('canvas');
      canvas.width = outputSize;
      canvas.height = outputSize;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        throw new Error('Unable to process image.');
      }

      const previewSize = 376;
      const circleRatio = 280 / previewSize;
      const baseScale = Math.max(previewSize / img.naturalWidth, previewSize / img.naturalHeight);
      const effectiveScale = baseScale * zoom;

      const drawWidth = img.naturalWidth * effectiveScale;
      const drawHeight = img.naturalHeight * effectiveScale;

      const centerPreviewX = previewSize / 2 + offset.x;
      const centerPreviewY = previewSize / 2 + offset.y;

      const cropRadiusInPreview = (previewSize * circleRatio) / 2;
      const cropLeftInPreview = previewSize / 2 - cropRadiusInPreview;
      const cropTopInPreview = previewSize / 2 - cropRadiusInPreview;

      const scaleToOutput = outputSize / (cropRadiusInPreview * 2);

      const destX = (centerPreviewX - drawWidth / 2 - cropLeftInPreview) * scaleToOutput;
      const destY = (centerPreviewY - drawHeight / 2 - cropTopInPreview) * scaleToOutput;

      ctx.clearRect(0, 0, outputSize, outputSize);
      ctx.drawImage(
        img,
        destX,
        destY,
        drawWidth * scaleToOutput,
        drawHeight * scaleToOutput
      );

      onSave(canvas.toDataURL('image/png'));
    } catch {
      setCropError('Upload failed. Please try selecting your photo again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-white/20 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="crop-photo-title"
    >
      <div className="w-full max-w-[440px] bg-white rounded-[20px] shadow-[0px_12px_40px_0px_rgba(0,0,0,0.25)] p-6 sm:p-[32px] flex flex-col items-center gap-[20px]">
        <h2
          id="crop-photo-title"
          className="font-['Inter',sans-serif] text-[22px] font-bold text-[#353241] leading-tight text-center"
        >
          Crop your photo
        </h2>

        <p className="font-['Inter',sans-serif] text-[13px] font-normal text-[#5f5f69] text-center max-w-[376px]">
          For best results, use a PNG or JPG image at least 300 × 300px.
        </p>

        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`relative w-full max-w-[376px] aspect-square rounded-[12px] overflow-hidden bg-[#18171d] select-none touch-none ${
            dragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          <img
            ref={imgRef}
            src={imageSrc}
            alt="Crop preview"
            draggable={false}
            onLoad={(e) => {
              const target = e.currentTarget;
              if (target.naturalWidth < 300 || target.naturalHeight < 300) {
                setDimensionWarning(
                  'This image is smaller than 300 × 300px and may appear blurry.'
                );
              } else {
                setDimensionWarning(undefined);
              }
            }}
            onError={() => setCropError('Unable to load image. Please choose another file.')}
            style={{
              transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px)) scale(${zoom})`,
            }}
            className="absolute left-1/2 top-1/2 min-w-full min-h-full max-w-none object-cover pointer-events-none"
          />

          {/* Dimmed overlay outside the 280px circular crop ring */}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none flex items-center justify-center"
          >
            <div className="size-[74.47%] rounded-full border-[1.5px] border-white shadow-[0_0_0_9999px_rgba(0,0,0,0.45)]" />
          </div>
        </div>

        <div className="flex items-center gap-[14px] w-full h-[20px]">
          <ImageIcon className="size-[16px] text-[#5f5f69] shrink-0" strokeWidth={1.75} />
          <input
            type="range"
            min={1}
            max={3}
            step={0.05}
            value={zoom}
            aria-label="Zoom photo"
            onChange={(e) => setZoom(parseFloat(e.target.value))}
            className="flex-1 h-[4px] accent-[#18171d] cursor-pointer"
          />
          <ImageIcon className="size-[20px] text-[#5f5f69] shrink-0" strokeWidth={1.75} />
        </div>

        {cropError && <FormError message={cropError} />}
        {!cropError && dimensionWarning && <FormError message={dimensionWarning} />}

        <div className="grid grid-cols-2 gap-[12px] w-full items-center">
          <Button
            type="button"
            variant="ghost"
            onClick={onCancel}
            className="font-['Inter',sans-serif] text-[14px] font-medium text-[#5f5f69]"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="font-['Inter',sans-serif] font-medium"
          >
            {isSaving ? 'Saving...' : 'Save Photo'}
          </Button>
        </div>
      </div>
    </div>
  );
}

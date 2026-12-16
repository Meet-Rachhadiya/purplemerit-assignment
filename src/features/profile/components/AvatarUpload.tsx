import { Plus, User } from 'lucide-react';
import React, { useRef } from 'react';
import { FormError } from '../../../components/ui/FormError';

interface AvatarUploadProps {
  avatarUrl?: string;
  uploadError?: string;
  onFileSelected: (file: File) => void;
  onValidationError: (message: string) => void;
}

const ACCEPTED_MIME_TYPES = new Set(['image/png', 'image/jpeg', 'image/jpg', 'image/webp']);
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

export function AvatarUpload({
  avatarUrl,
  uploadError,
  onFileSelected,
  onValidationError,
}: AvatarUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!ACCEPTED_MIME_TYPES.has(file.type)) {
      onValidationError('Unsupported file format. Please upload a PNG or JPG image.');
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      onValidationError('File is too large. Please choose an image under 5 MB.');
      return;
    }

    onFileSelected(file);
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        aria-label="Upload profile photo"
        className="relative size-[90px] rounded-full cursor-pointer group focus:outline-none"
      >
        <div className="size-[90px] rounded-full bg-[#d9d9d9] flex items-center justify-center overflow-hidden">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt="Profile preview"
              className="size-full object-cover"
            />
          ) : (
            <User className="size-[45px] text-[#5f5f69]" strokeWidth={1.6} />
          )}
        </div>

        <span className="absolute right-0 bottom-0 size-[22px] rounded-full bg-[#353241] text-white flex items-center justify-center shadow-sm group-hover:bg-[#18171d] transition-colors">
          <Plus className="size-[13px]" strokeWidth={2.5} />
        </span>
      </button>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={handleFileChange}
      />

      {uploadError && <FormError message={uploadError} className="justify-center" />}
    </div>
  );
}

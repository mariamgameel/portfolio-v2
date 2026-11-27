import { useRef, useState, type ChangeEvent } from 'react';
import { ImagePlus, Loader2, Trash2 } from 'lucide-react';
import { uploadPortfolioImage } from '../../services/adminApi';
import { validateImageFile } from '../../lib/validators';

interface ImageUploadFieldProps {
  label: string;
  value: string;
  folder: string;
  onChange: (nextUrl: string) => void;
  onError?: (msg: string) => void;
}

export function ImageUploadField({
  label,
  value,
  folder,
  onChange,
  onError,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [localPreview, setLocalPreview] = useState<string | null>(null);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      onError?.(validationError);
      e.target.value = '';
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setLocalPreview(previewUrl);
    setUploading(true);

    try {
      const publicUrl = await uploadPortfolioImage(file, folder);
      onChange(publicUrl);
    } catch (err) {
      onError?.(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      URL.revokeObjectURL(previewUrl);
      setLocalPreview(null);
      setUploading(false);
      e.target.value = '';
    }
  };

  const displayUrl = localPreview || value;

  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-slate-200">{label}</label>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative h-24 w-36 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-[#1b1f30]">
          {displayUrl ? (
            <img src={displayUrl} alt={label} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-slate-400">
              No image
            </div>
          )}
          {uploading && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/60">
              <Loader2 className="h-5 w-5 animate-spin text-[#e6d3b3]" />
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-2">
          <div className="flex flex-wrap gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#e6d3b3]/45 bg-[#e6d3b3]/10 px-3.5 py-2 text-xs font-medium text-[#f1e5ce] transition hover:bg-[#e6d3b3]/20 disabled:opacity-50"
            >
              <ImagePlus className="h-3.5 w-3.5" />
              <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
            </button>

            {value && (
              <button
                type="button"
                onClick={() => onChange('')}
                className="inline-flex items-center gap-1 rounded-xl border border-white/15 px-3 py-2 text-xs text-rose-300 transition hover:bg-rose-500/15"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear</span>
              </button>
            )}
          </div>

          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Or paste an existing image URL (https:// or /images/...)"
            className="w-full rounded-xl border border-white/15 bg-[#1b1f30] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-[#e6d3b3]/50 focus:outline-none"
          />
          <p className="text-[11px] text-slate-400">PNG, JPEG, or WebP up to 5 MB.</p>
        </div>
      </div>
    </div>
  );
}

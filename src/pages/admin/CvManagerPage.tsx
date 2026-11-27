import { useRef, useState, type ChangeEvent } from 'react';
import { FileDown, FileText, Upload } from 'lucide-react';
import { useAdminData } from '../../components/admin/AdminContext';
import { useToast } from '../../components/ui/Toast';
import { isSafeUrl, validatePdfFile } from '../../lib/validators';
import { saveSiteProfile, uploadCvPdf } from '../../services/adminApi';

export function CvManagerPage() {
  const { profile, refresh } = useAdminData();
  const { notify } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleCvUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !profile) return;

    const validationError = validatePdfFile(file);
    if (validationError) {
      notify(validationError, 'error');
      e.target.value = '';
      return;
    }

    setUploading(true);
    try {
      const { url, filename } = await uploadCvPdf(file);
      await saveSiteProfile(profile.id, {
        cv_file_url: url,
        cv_filename: filename,
        cv_updated_at: new Date().toISOString(),
      });
      await refresh();
      notify('CV PDF updated successfully.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'CV upload failed.', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-editorial text-3xl font-medium text-white">CV &amp; Files Manager</h1>
        <p className="mt-1 text-sm text-slate-300">
          Replace the downloadable CV PDF without modifying source code.
        </p>
      </div>

      <div className="rounded-2xl border border-white/10 bg-[#23283d] p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#e6d3b3]/35 bg-[#e6d3b3]/10 text-[#e6d3b3]">
              <FileText className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">
                {profile?.cv_filename || 'No CV filename set'}
              </p>
              <p className="text-xs text-slate-400">
                {profile?.cv_updated_at
                  ? `Last updated: ${new Date(profile.cv_updated_at).toLocaleString()}`
                  : 'Default repository PDF'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {profile?.cv_file_url && isSafeUrl(profile.cv_file_url) && (
              <a
                href={profile.cv_file_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-4 py-2 text-xs font-medium text-slate-100 hover:bg-white/10"
              >
                <FileDown className="h-3.5 w-3.5 text-[#e6d3b3]" />
                <span>Preview Current PDF</span>
              </a>
            )}

            <input
              ref={inputRef}
              type="file"
              accept="application/pdf"
              onChange={handleCvUpload}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#e6d3b3]/50 bg-[#a79cc8]/30 px-4 py-2 text-xs font-medium text-white hover:bg-[#a79cc8]/45 disabled:opacity-50"
            >
              <Upload className="h-3.5 w-3.5 text-[#e6d3b3]" />
              <span>{uploading ? 'Uploading...' : 'Upload Replacement PDF'}</span>
            </button>
          </div>
        </div>

        <p className="mt-4 text-xs text-slate-400">
          Accepted format: PDF up to 10 MB. Stored in the <code className="font-mono">portfolio-docs</code> bucket.
        </p>
      </div>
    </div>
  );
}

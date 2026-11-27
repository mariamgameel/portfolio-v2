import { useState, type FormEvent } from 'react';
import { Award, Pencil, Plus, Save, Trash2 } from 'lucide-react';
import { useAdminData } from '../../components/admin/AdminContext';
import { ImageUploadField } from '../../components/admin/ImageUploadField';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { useToast } from '../../components/ui/Toast';
import { certificationSchema } from '../../lib/validators';
import { deleteCertification, upsertCertification } from '../../services/adminApi';
import type { Certification } from '../../types/portfolio';

export function CertificationsManagerPage() {
  const { certifications, refresh } = useAdminData();
  const { notify } = useToast();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [title, setTitle] = useState('');
  const [issuer, setIssuer] = useState('');
  const [issueDate, setIssueDate] = useState('');
  const [credentialUrl, setCredentialUrl] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [category, setCategory] = useState('Cloud & AWS');
  const [displayOrder, setDisplayOrder] = useState(1);
  const [published, setPublished] = useState(true);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<Certification | null>(null);

  const openCreate = () => {
    setEditingId(undefined);
    setTitle('');
    setIssuer('');
    setIssueDate('');
    setCredentialUrl('');
    setImageUrl('');
    setCategory('Cloud & AWS');
    setDisplayOrder(certifications.length + 1);
    setPublished(true);
    setShowForm(true);
  };

  const openEdit = (cert: Certification) => {
    setEditingId(cert.id);
    setTitle(cert.title);
    setIssuer(cert.issuer);
    setIssueDate(cert.issue_date);
    setCredentialUrl(cert.credential_url);
    setImageUrl(cert.image_url);
    setCategory(cert.category);
    setDisplayOrder(cert.display_order);
    setPublished(cert.published);
    setShowForm(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = certificationSchema.safeParse({
      title,
      issuer,
      issue_date: issueDate,
      credential_url: credentialUrl,
      image_url: imageUrl,
      category,
      display_order: displayOrder,
      published,
    });
    if (!parsed.success) {
      notify(parsed.error.issues[0]?.message || 'Validation failed.', 'error');
      return;
    }

    setSaving(true);
    try {
      await upsertCertification(editingId, parsed.data);
      await refresh();
      setShowForm(false);
      notify('Certification saved.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    try {
      await deleteCertification(confirmDelete.id);
      await refresh();
      setConfirmDelete(null);
      notify('Certification deleted.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Delete failed.', 'error');
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-editorial text-3xl font-medium text-white">
            Certifications Manager
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Add credentials, upload certificate images, and attach verified credential links.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl border border-[#e6d3b3]/50 bg-[#e6d3b3]/15 px-4 py-2.5 text-sm font-medium text-[#f1e5ce] hover:bg-[#e6d3b3]/25"
        >
          <Plus className="h-4 w-4" />
          <span>Add Certification</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-2xl border border-[#e6d3b3]/30 bg-[#23283d] p-6"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-200">Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#191d2e] px-3.5 py-2 text-sm text-white focus:border-[#e6d3b3]/50 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-200">
                Issuing Organization *
              </label>
              <input
                type="text"
                required
                value={issuer}
                onChange={(e) => setIssuer(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#191d2e] px-3.5 py-2 text-sm text-white focus:border-[#e6d3b3]/50 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-200">Issue Date</label>
              <input
                type="text"
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
                placeholder="April 2026"
                className="w-full rounded-xl border border-white/15 bg-[#191d2e] px-3.5 py-2 text-sm text-white focus:border-[#e6d3b3]/50 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-200">Category *</label>
              <input
                type="text"
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#191d2e] px-3.5 py-2 text-sm text-white focus:border-[#e6d3b3]/50 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-200">
                Credential URL
              </label>
              <input
                type="url"
                value={credentialUrl}
                onChange={(e) => setCredentialUrl(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-xl border border-white/15 bg-[#191d2e] px-3.5 py-2 text-sm text-white focus:border-[#e6d3b3]/50 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-200">Order</label>
              <input
                type="number"
                min={0}
                value={displayOrder}
                onChange={(e) => setDisplayOrder(Number(e.target.value) || 0)}
                className="w-full rounded-xl border border-white/15 bg-[#191d2e] px-3.5 py-2 text-sm text-white focus:border-[#e6d3b3]/50 focus:outline-none"
              />
            </div>
          </div>

          <ImageUploadField
            label="Certificate Image"
            value={imageUrl}
            folder="certs"
            onChange={setImageUrl}
            onError={(msg) => notify(msg, 'error')}
          />

          <div className="flex items-center justify-between border-t border-white/10 pt-4">
            <label className="flex items-center gap-2 text-xs text-slate-200">
              <input
                type="checkbox"
                checked={published}
                onChange={(e) => setPublished(e.target.checked)}
              />
              <span>Published</span>
            </label>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-xl border border-white/15 px-4 py-2 text-xs text-slate-200 hover:bg-white/10"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#e6d3b3]/50 bg-[#a79cc8]/30 px-4 py-2 text-xs font-medium text-white hover:bg-[#a79cc8]/45"
              >
                <Save className="h-3.5 w-3.5" />
                <span>{saving ? 'Saving...' : 'Save Certification'}</span>
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {certifications.map((cert) => (
          <div
            key={cert.id}
            className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#23283d] p-4"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-12 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white/10 bg-[#191d2e]">
                {cert.image_url ? (
                  <img src={cert.image_url} alt={cert.title} className="h-full w-full object-cover" />
                ) : (
                  <Award className="h-4 w-4 text-[#e6d3b3]/70" />
                )}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">{cert.title}</p>
                <p className="truncate text-xs text-slate-300">
                  {cert.issuer}
                  {cert.issue_date ? ` · ${cert.issue_date}` : ''}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 gap-1">
              <button
                type="button"
                onClick={() => openEdit(cert)}
                className="rounded-lg border border-white/10 p-2 text-slate-200 hover:bg-white/10"
                aria-label={`Edit ${cert.title}`}
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(cert)}
                className="rounded-lg border border-rose-400/20 p-2 text-rose-300 hover:bg-rose-500/15"
                aria-label={`Delete ${cert.title}`}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title="Delete Certification"
        description={`Delete "${confirmDelete?.title}"?`}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
}

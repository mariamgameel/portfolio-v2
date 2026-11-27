import { useState, type FormEvent } from 'react';
import { Pencil, Plus, Save, Trash2 } from 'lucide-react';
import { useAdminData } from '../../components/admin/AdminContext';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { useToast } from '../../components/ui/Toast';
import { educationSchema, experienceSchema } from '../../lib/validators';
import {
  deleteEducation,
  deleteExperience,
  upsertEducation,
  upsertExperience,
} from '../../services/adminApi';
import type { Education, Experience } from '../../types/portfolio';

interface JourneyManagerProps {
  mode: 'experience' | 'education';
}

export function JourneyManagerPage({ mode }: JourneyManagerProps) {
  const { experiences, education, refresh } = useAdminData();
  const { notify } = useToast();

  const isExp = mode === 'experience';
  const items = isExp ? experiences : education;

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [titleField, setTitleField] = useState('');
  const [orgField, setOrgField] = useState('');
  const [typeField, setTypeField] = useState('');
  const [startField, setStartField] = useState('');
  const [endField, setEndField] = useState('');
  const [description, setDescription] = useState('');
  const [highlightsText, setHighlightsText] = useState('');
  const [displayOrder, setDisplayOrder] = useState(1);
  const [published, setPublished] = useState(true);
  const [saving, setSaving] = useState(false);
  const [confirmItem, setConfirmItem] = useState<{ id: string; label: string } | null>(null);

  const openCreate = () => {
    setEditingId(undefined);
    setTitleField('');
    setOrgField('');
    setTypeField('');
    setStartField('');
    setEndField('');
    setDescription('');
    setHighlightsText('');
    setDisplayOrder(items.length + 1);
    setPublished(true);
    setShowForm(true);
  };

  const openEditExp = (exp: Experience) => {
    setEditingId(exp.id);
    setTitleField(exp.role);
    setOrgField(exp.organization);
    setTypeField(exp.employment_type);
    setStartField(exp.start_date);
    setEndField(exp.end_date);
    setDescription(exp.description);
    setHighlightsText(exp.highlights.join('\n'));
    setDisplayOrder(exp.display_order);
    setPublished(exp.published);
    setShowForm(true);
  };

  const openEditEdu = (edu: Education) => {
    setEditingId(edu.id);
    setTitleField(edu.degree);
    setOrgField(edu.institution);
    setTypeField('');
    setStartField(edu.start_year);
    setEndField(edu.end_year);
    setDescription(edu.description);
    setHighlightsText(edu.highlights.join('\n'));
    setDisplayOrder(edu.display_order);
    setPublished(edu.published);
    setShowForm(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    const highlights = highlightsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    setSaving(true);
    try {
      if (isExp) {
        const parsed = experienceSchema.safeParse({
          role: titleField,
          organization: orgField,
          employment_type: typeField,
          start_date: startField,
          end_date: endField,
          description,
          highlights,
          display_order: displayOrder,
          published,
        });
        if (!parsed.success) {
          notify(parsed.error.issues[0]?.message || 'Validation failed.', 'error');
          setSaving(false);
          return;
        }
        await upsertExperience(editingId, parsed.data);
      } else {
        const parsed = educationSchema.safeParse({
          degree: titleField,
          institution: orgField,
          start_year: startField,
          end_year: endField,
          description,
          highlights,
          display_order: displayOrder,
          published,
        });
        if (!parsed.success) {
          notify(parsed.error.issues[0]?.message || 'Validation failed.', 'error');
          setSaving(false);
          return;
        }
        await upsertEducation(editingId, parsed.data);
      }
      await refresh();
      setShowForm(false);
      notify(`${isExp ? 'Experience' : 'Education'} entry saved.`, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmItem) return;
    try {
      if (isExp) await deleteExperience(confirmItem.id);
      else await deleteEducation(confirmItem.id);
      await refresh();
      setConfirmItem(null);
      notify('Entry deleted.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Delete failed.', 'error');
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-editorial text-3xl font-medium text-white">
            {isExp ? 'Experience Manager' : 'Education & Training Manager'}
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            {isExp
              ? 'Manage internships, roles, dates, and engineering highlights.'
              : 'Manage university degrees, diplomas, and formal training.'}
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl border border-[#e6d3b3]/50 bg-[#e6d3b3]/15 px-4 py-2.5 text-sm font-medium text-[#f1e5ce] hover:bg-[#e6d3b3]/25"
        >
          <Plus className="h-4 w-4" />
          <span>{isExp ? 'Add Experience' : 'Add Education'}</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-2xl border border-[#e6d3b3]/30 bg-[#23283d] p-6"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-200">
                {isExp ? 'Role Title *' : 'Degree / Program *'}
              </label>
              <input
                type="text"
                required
                value={titleField}
                onChange={(e) => setTitleField(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#191d2e] px-3.5 py-2 text-sm text-white focus:border-[#e6d3b3]/50 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-200">
                {isExp ? 'Organization *' : 'Institution *'}
              </label>
              <input
                type="text"
                required
                value={orgField}
                onChange={(e) => setOrgField(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#191d2e] px-3.5 py-2 text-sm text-white focus:border-[#e6d3b3]/50 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            {isExp && (
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-200">
                  Employment Type
                </label>
                <input
                  type="text"
                  value={typeField}
                  onChange={(e) => setTypeField(e.target.value)}
                  placeholder="Internship"
                  className="w-full rounded-xl border border-white/15 bg-[#191d2e] px-3.5 py-2 text-sm text-white focus:border-[#e6d3b3]/50 focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-200">
                {isExp ? 'Start Date *' : 'Start Year *'}
              </label>
              <input
                type="text"
                required
                value={startField}
                onChange={(e) => setStartField(e.target.value)}
                placeholder={isExp ? 'Feb 2025' : '2025'}
                className="w-full rounded-xl border border-white/15 bg-[#191d2e] px-3.5 py-2 text-sm text-white focus:border-[#e6d3b3]/50 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-200">
                {isExp ? 'End Date' : 'End Year'}
              </label>
              <input
                type="text"
                value={endField}
                onChange={(e) => setEndField(e.target.value)}
                placeholder={isExp ? 'Oct 2025' : '2026'}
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

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-200">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-[#191d2e] px-3.5 py-2 text-sm text-white focus:border-[#e6d3b3]/50 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-200">
              Highlights (one per line)
            </label>
            <textarea
              rows={4}
              value={highlightsText}
              onChange={(e) => setHighlightsText(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-[#191d2e] px-3.5 py-2 text-sm text-white focus:border-[#e6d3b3]/50 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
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
                <span>{saving ? 'Saving...' : 'Save Entry'}</span>
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {isExp
          ? experiences.map((exp) => (
              <div
                key={exp.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#23283d] p-5 sm:flex-row sm:items-center"
              >
                <div>
                  <h2 className="font-semibold text-white">
                    {exp.role} · <span className="text-[#c8bfe2]">{exp.organization}</span>
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-300">
                    {exp.start_date}
                    {exp.end_date && exp.end_date !== exp.start_date ? ` – ${exp.end_date}` : ''}
                    {exp.employment_type ? ` · ${exp.employment_type}` : ''} · Order #
                    {exp.display_order}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => openEditExp(exp)}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-slate-200 hover:bg-white/10"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmItem({ id: exp.id, label: `${exp.role} at ${exp.organization}` })}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-400/20 px-3 py-1.5 text-xs text-rose-300 hover:bg-rose-500/15"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))
          : education.map((edu) => (
              <div
                key={edu.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#23283d] p-5 sm:flex-row sm:items-center"
              >
                <div>
                  <h2 className="font-semibold text-white">
                    {edu.degree} · <span className="text-[#c8bfe2]">{edu.institution}</span>
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-300">
                    {edu.start_year}
                    {edu.end_year ? ` – ${edu.end_year}` : ''} · Order #{edu.display_order}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => openEditEdu(edu)}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-slate-200 hover:bg-white/10"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmItem({ id: edu.id, label: `${edu.degree} (${edu.institution})` })}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-400/20 px-3 py-1.5 text-xs text-rose-300 hover:bg-rose-500/15"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))}
      </div>

      <ConfirmDialog
        open={Boolean(confirmItem)}
        title="Delete Entry"
        description={`Are you sure you want to delete "${confirmItem?.label}"?`}
        onConfirm={handleDelete}
        onCancel={() => setConfirmItem(null)}
      />
    </div>
  );
}

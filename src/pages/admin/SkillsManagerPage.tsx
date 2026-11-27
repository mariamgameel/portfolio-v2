import { useState, type FormEvent } from 'react';
import { Pencil, Plus, Save, Trash2 } from 'lucide-react';
import { useAdminData } from '../../components/admin/AdminContext';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { useToast } from '../../components/ui/Toast';
import { skillSchema } from '../../lib/validators';
import { deleteSkill, upsertSkill } from '../../services/adminApi';
import { SKILL_CATEGORIES, type Skill, type SkillCategory } from '../../types/portfolio';

export function SkillsManagerPage() {
  const { skills, refresh } = useAdminData();
  const { notify } = useToast();

  const [categoryFilter, setCategoryFilter] = useState<'All' | SkillCategory>('All');
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<SkillCategory>('Programming Languages');
  const [subgroup, setSubgroup] = useState('');
  const [displayOrder, setDisplayOrder] = useState(1);
  const [published, setPublished] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<Skill | null>(null);

  const startCreate = () => {
    setEditingId(undefined);
    setName('');
    setCategory(categoryFilter === 'All' ? 'Programming Languages' : categoryFilter);
    setSubgroup('');
    setDisplayOrder(skills.length + 1);
    setPublished(true);
    setShowForm(true);
  };

  const startEdit = (skill: Skill) => {
    setEditingId(skill.id);
    setName(skill.name);
    setCategory(skill.category);
    setSubgroup(skill.subgroup);
    setDisplayOrder(skill.display_order);
    setPublished(skill.published);
    setShowForm(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = skillSchema.safeParse({
      name,
      category,
      subgroup,
      display_order: displayOrder,
      published,
    });
    if (!parsed.success) {
      notify(parsed.error.issues[0]?.message || 'Invalid skill data.', 'error');
      return;
    }

    setSaving(true);
    try {
      await upsertSkill(editingId, {
        name: parsed.data.name,
        category: parsed.data.category as SkillCategory,
        subgroup: parsed.data.subgroup,
        display_order: parsed.data.display_order,
        published: parsed.data.published,
      });
      await refresh();
      setShowForm(false);
      notify(editingId ? 'Skill updated.' : 'Skill added.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    try {
      await deleteSkill(confirmDelete.id);
      await refresh();
      setConfirmDelete(null);
      notify('Skill removed.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Delete failed.', 'error');
    }
  };

  const visibleSkills = skills.filter(
    (s) => categoryFilter === 'All' || s.category === categoryFilter,
  );

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-editorial text-3xl font-medium text-white">Skills Manager</h1>
          <p className="mt-1 text-sm text-slate-300">
            Organize skills into portfolio categories and control display order.
          </p>
        </div>

        <button
          type="button"
          onClick={startCreate}
          className="inline-flex items-center gap-2 rounded-xl border border-[#e6d3b3]/50 bg-[#e6d3b3]/15 px-4 py-2.5 text-sm font-medium text-[#f1e5ce] hover:bg-[#e6d3b3]/25"
        >
          <Plus className="h-4 w-4" />
          <span>Add Skill</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-2xl border border-[#e6d3b3]/30 bg-[#23283d] p-6"
        >
          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-200">Skill Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#191d2e] px-3 py-2 text-sm text-white focus:border-[#e6d3b3]/50 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-200">Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as SkillCategory)}
                className="w-full rounded-xl border border-white/15 bg-[#191d2e] px-3 py-2 text-sm text-white focus:border-[#e6d3b3]/50 focus:outline-none"
              >
                {SKILL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-200">
                Subgroup Label
              </label>
              <input
                type="text"
                value={subgroup}
                onChange={(e) => setSubgroup(e.target.value)}
                placeholder="e.g. AI Integration"
                className="w-full rounded-xl border border-white/15 bg-[#191d2e] px-3 py-2 text-sm text-white focus:border-[#e6d3b3]/50 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-200">Order</label>
              <input
                type="number"
                min={0}
                value={displayOrder}
                onChange={(e) => setDisplayOrder(Number(e.target.value) || 0)}
                className="w-full rounded-xl border border-white/15 bg-[#191d2e] px-3 py-2 text-sm text-white focus:border-[#e6d3b3]/50 focus:outline-none"
              />
            </div>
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
                <span>{saving ? 'Saving...' : 'Save Skill'}</span>
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="flex flex-wrap gap-2">
        {(['All', ...SKILL_CATEGORIES] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              categoryFilter === cat
                ? 'border border-[#e6d3b3]/50 bg-white/15 text-white'
                : 'border border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {visibleSkills.map((skill) => (
          <div
            key={skill.id}
            className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#23283d] p-4"
          >
            <div>
              <p className="text-sm font-semibold text-white">{skill.name}</p>
              <p className="text-[11px] text-slate-300">
                {skill.category}
                {skill.subgroup ? ` · ${skill.subgroup}` : ''}
              </p>
              <p className="mt-0.5 text-[10px] text-slate-400">
                Order #{skill.display_order} · {skill.published ? 'Published' : 'Hidden'}
              </p>
            </div>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => startEdit(skill)}
                className="rounded-lg border border-white/10 p-2 text-slate-200 hover:bg-white/10"
                aria-label={`Edit ${skill.name}`}
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(skill)}
                className="rounded-lg border border-rose-400/20 p-2 text-rose-300 hover:bg-rose-500/15"
                aria-label={`Delete ${skill.name}`}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title="Delete Skill"
        description={`Remove "${confirmDelete?.name}" from your portfolio?`}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
}

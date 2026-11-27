import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ImagePlus,
  Pencil,
  Plus,
  Save,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useAdminData } from '../../components/admin/AdminContext';
import { ImageUploadField } from '../../components/admin/ImageUploadField';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { useToast } from '../../components/ui/Toast';
import { projectSchema, slugify, validateImageFile } from '../../lib/validators';
import {
  addProjectScreenshot,
  deleteProject,
  deleteProjectScreenshot,
  reorderProjects,
  updateScreenshotOrder,
  uploadPortfolioImage,
  upsertProject,
} from '../../services/adminApi';
import type { Project, ProjectScreenshot } from '../../types/portfolio';

interface ProjectFormState {
  id?: string;
  title: string;
  slug: string;
  short_description: string;
  full_description: string;
  problem_statement: string;
  challenges_solutions: string;
  technologiesText: string;
  featuresText: string;
  thumbnail_url: string;
  github_url: string;
  live_demo_url: string;
  status: 'draft' | 'published';
  is_featured: boolean;
  display_order: number;
}

function toFormState(project?: Project, nextOrder = 1): ProjectFormState {
  if (!project) {
    return {
      title: '',
      slug: '',
      short_description: '',
      full_description: '',
      problem_statement: '',
      challenges_solutions: '',
      technologiesText: '',
      featuresText: '',
      thumbnail_url: '',
      github_url: '',
      live_demo_url: '',
      status: 'draft',
      is_featured: false,
      display_order: nextOrder,
    };
  }
  return {
    id: project.id,
    title: project.title,
    slug: project.slug,
    short_description: project.short_description,
    full_description: project.full_description,
    problem_statement: project.problem_statement,
    challenges_solutions: project.challenges_solutions,
    technologiesText: project.technologies.join(', '),
    featuresText: project.key_features.join('\n'),
    thumbnail_url: project.thumbnail_url,
    github_url: project.github_url,
    live_demo_url: project.live_demo_url,
    status: project.status,
    is_featured: project.is_featured,
    display_order: project.display_order,
  };
}

export function ProjectsManagerPage() {
  const { projects, refresh } = useAdminData();
  const { notify } = useToast();
  const screenshotInputRef = useRef<HTMLInputElement>(null);

  const [editing, setEditing] = useState<ProjectFormState | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingShots, setUploadingShots] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState(false);

  const activeProject = editing?.id
    ? projects.find((p) => p.id === editing.id) ?? null
    : null;
  const activeScreenshots: ProjectScreenshot[] = activeProject?.screenshots ?? [];

  const handleStartNew = () => {
    setSlugTouched(false);
    setEditing(toFormState(undefined, projects.length + 1));
  };

  const handleEdit = (project: Project) => {
    setSlugTouched(true);
    setEditing(toFormState(project));
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;

    const technologies = editing.technologiesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const key_features = editing.featuresText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const parsed = projectSchema.safeParse({
      title: editing.title,
      slug: editing.slug,
      short_description: editing.short_description,
      full_description: editing.full_description,
      problem_statement: editing.problem_statement,
      challenges_solutions: editing.challenges_solutions,
      technologies,
      key_features,
      thumbnail_url: editing.thumbnail_url,
      github_url: editing.github_url,
      live_demo_url: editing.live_demo_url,
      status: editing.status,
      is_featured: editing.is_featured,
      display_order: editing.display_order,
    });

    if (!parsed.success) {
      notify(parsed.error.issues[0]?.message || 'Validation failed.', 'error');
      return;
    }

    setSaving(true);
    try {
      const saved = await upsertProject(editing.id, parsed.data);
      await refresh();
      setEditing(toFormState({ ...saved, screenshots: activeScreenshots }));
      setSlugTouched(true);
      notify(editing.id ? 'Project updated.' : 'Project created. You can now upload screenshots below.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to save project.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleMoveProject = async (idx: number, direction: -1 | 1) => {
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= projects.length) return;
    const copy = [...projects];
    const [moved] = copy.splice(idx, 1);
    copy.splice(targetIdx, 0, moved);
    try {
      await reorderProjects(copy.map((p) => p.id));
      await refresh();
      notify('Project order updated.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Reorder failed.', 'error');
    }
  };

  const handleToggleStatus = async (project: Project) => {
    const nextStatus = project.status === 'published' ? 'draft' : 'published';
    try {
      await upsertProject(project.id, {
        slug: project.slug,
        title: project.title,
        short_description: project.short_description,
        full_description: project.full_description,
        problem_statement: project.problem_statement,
        challenges_solutions: project.challenges_solutions,
        technologies: project.technologies,
        key_features: project.key_features,
        thumbnail_url: project.thumbnail_url,
        github_url: project.github_url,
        live_demo_url: project.live_demo_url,
        status: nextStatus,
        is_featured: project.is_featured,
        display_order: project.display_order,
      });
      await refresh();
      notify(`Project marked as ${nextStatus}.`, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to update status.', 'error');
    }
  };

  const handleUploadScreenshots = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0 || !editing?.id) return;

    for (const f of files) {
      const errMsg = validateImageFile(f);
      if (errMsg) {
        notify(`${f.name}: ${errMsg}`, 'error');
        e.target.value = '';
        return;
      }
    }

    setUploadingShots(true);
    try {
      let nextOrder = activeScreenshots.length + 1;
      for (const file of files) {
        const url = await uploadPortfolioImage(file, `projects/${editing.slug || editing.id}`);
        const defaultCaption = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' ');
        await addProjectScreenshot(editing.id, url, defaultCaption, nextOrder++);
      }
      await refresh();
      notify(`${files.length} screenshot(s) uploaded.`, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Screenshot upload failed.', 'error');
    } finally {
      setUploadingShots(false);
      e.target.value = '';
    }
  };

  const handleMoveScreenshot = async (idx: number, direction: -1 | 1) => {
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= activeScreenshots.length) return;
    const copy = [...activeScreenshots];
    const [moved] = copy.splice(idx, 1);
    copy.splice(targetIdx, 0, moved);
    try {
      await updateScreenshotOrder(copy);
      await refresh();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to reorder screenshots.', 'error');
    }
  };

  const handleDeleteScreenshot = async (shotId: string) => {
    try {
      await deleteProjectScreenshot(shotId);
      await refresh();
      notify('Screenshot removed.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to delete screenshot.', 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      await deleteProject(confirmDelete.id);
      if (editing?.id === confirmDelete.id) setEditing(null);
      await refresh();
      notify('Project deleted.', 'success');
      setConfirmDelete(null);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to delete project.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-editorial text-3xl font-medium text-white">Projects Manager</h1>
          <p className="mt-1 text-sm text-slate-300">
            Create, edit, publish, reorder, and upload application screenshots.
          </p>
        </div>

        <button
          type="button"
          onClick={handleStartNew}
          className="inline-flex items-center gap-2 rounded-xl border border-[#e6d3b3]/50 bg-[#e6d3b3]/15 px-4 py-2.5 text-sm font-medium text-[#f1e5ce] transition hover:bg-[#e6d3b3]/25"
        >
          <Plus className="h-4 w-4" />
          <span>Add Project</span>
        </button>
      </div>

      {/* Project List */}
      <div className="space-y-3">
        {projects.map((project, idx) => (
          <div
            key={project.id}
            className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#23283d] p-4 sm:flex-row sm:items-center"
          >
            <div className="flex items-center gap-4">
              <div className="h-14 w-20 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-[#191d2e]">
                {project.thumbnail_url || project.screenshots?.[0]?.image_url ? (
                  <img
                    src={project.thumbnail_url || project.screenshots?.[0]?.image_url}
                    alt={project.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-[10px] text-slate-400">
                    No image
                  </div>
                )}
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-semibold text-white">{project.title}</h2>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                      project.status === 'published'
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : 'bg-amber-500/15 text-amber-200'
                    }`}
                  >
                    {project.status}
                  </span>
                  {project.is_featured && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#e6d3b3]/15 px-2 py-0.5 text-[10px] font-medium text-[#f1e5ce]">
                      <Sparkles className="h-2.5 w-2.5" />
                      Featured
                    </span>
                  )}
                </div>
                <p className="mt-1 line-clamp-1 text-xs text-slate-300">
                  {project.short_description}
                </p>
                <p className="mt-1 text-[11px] text-slate-400">
                  {project.screenshots?.length ?? 0} screenshot(s) · Order #{project.display_order}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={idx === 0}
                onClick={() => handleMoveProject(idx, -1)}
                title="Move up"
                className="rounded-lg border border-white/10 p-2 text-slate-300 hover:bg-white/10 disabled:opacity-30"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={idx === projects.length - 1}
                onClick={() => handleMoveProject(idx, 1)}
                title="Move down"
                className="rounded-lg border border-white/10 p-2 text-slate-300 hover:bg-white/10 disabled:opacity-30"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleToggleStatus(project)}
                className="rounded-lg border border-white/15 px-3 py-1.5 text-xs text-slate-200 hover:bg-white/10"
              >
                {project.status === 'published' ? 'Unpublish' : 'Publish'}
              </button>
              <button
                type="button"
                onClick={() => handleEdit(project)}
                className="inline-flex items-center gap-1 rounded-lg border border-[#e6d3b3]/40 bg-[#e6d3b3]/10 px-3 py-1.5 text-xs font-medium text-[#f1e5ce] hover:bg-[#e6d3b3]/20"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(project)}
                className="inline-flex items-center gap-1 rounded-lg border border-rose-400/25 px-3 py-1.5 text-xs text-rose-300 hover:bg-rose-500/15"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Create / Edit Project Drawer Form */}
      {editing && (
        <form
          onSubmit={handleSave}
          className="space-y-5 rounded-2xl border border-[#e6d3b3]/30 bg-[#23283d] p-6"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <h2 className="font-editorial text-2xl font-medium text-white">
              {editing.id ? `Editing: ${editing.title}` : 'New Project'}
            </h2>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-xs text-slate-300 hover:text-white"
            >
              Close Editor
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-200">
                Project Name *
              </label>
              <input
                type="text"
                required
                value={editing.title}
                onChange={(e) => {
                  const title = e.target.value;
                  setEditing((prev) =>
                    prev
                      ? {
                          ...prev,
                          title,
                          slug: !slugTouched ? slugify(title) : prev.slug,
                        }
                      : prev,
                  );
                }}
                className="w-full rounded-xl border border-white/15 bg-[#191d2e] px-3.5 py-2.5 text-sm text-white focus:border-[#e6d3b3]/50 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-200">Slug *</label>
              <input
                type="text"
                required
                value={editing.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setEditing((prev) => (prev ? { ...prev, slug: slugify(e.target.value) } : prev));
                }}
                className="w-full rounded-xl border border-white/15 bg-[#191d2e] px-3.5 py-2.5 text-sm text-white focus:border-[#e6d3b3]/50 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-200">
              Short Description *
            </label>
            <textarea
              rows={2}
              required
              value={editing.short_description}
              onChange={(e) =>
                setEditing((prev) => (prev ? { ...prev, short_description: e.target.value } : prev))
              }
              className="w-full rounded-xl border border-white/15 bg-[#191d2e] px-3.5 py-2.5 text-sm text-white focus:border-[#e6d3b3]/50 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-200">
              Full Description
            </label>
            <textarea
              rows={3}
              value={editing.full_description}
              onChange={(e) =>
                setEditing((prev) => (prev ? { ...prev, full_description: e.target.value } : prev))
              }
              className="w-full rounded-xl border border-white/15 bg-[#191d2e] px-3.5 py-2.5 text-sm text-white focus:border-[#e6d3b3]/50 focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-200">
                Problem It Solves
              </label>
              <textarea
                rows={3}
                value={editing.problem_statement}
                onChange={(e) =>
                  setEditing((prev) =>
                    prev ? { ...prev, problem_statement: e.target.value } : prev,
                  )
                }
                className="w-full rounded-xl border border-white/15 bg-[#191d2e] px-3.5 py-2.5 text-sm text-white focus:border-[#e6d3b3]/50 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-200">
                Challenges &amp; Solutions
              </label>
              <textarea
                rows={3}
                value={editing.challenges_solutions}
                onChange={(e) =>
                  setEditing((prev) =>
                    prev ? { ...prev, challenges_solutions: e.target.value } : prev,
                  )
                }
                className="w-full rounded-xl border border-white/15 bg-[#191d2e] px-3.5 py-2.5 text-sm text-white focus:border-[#e6d3b3]/50 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-200">
                Technologies (comma-separated) *
              </label>
              <input
                type="text"
                required
                value={editing.technologiesText}
                onChange={(e) =>
                  setEditing((prev) =>
                    prev ? { ...prev, technologiesText: e.target.value } : prev,
                  )
                }
                placeholder="React, Node.js, Express.js, MongoDB"
                className="w-full rounded-xl border border-white/15 bg-[#191d2e] px-3.5 py-2.5 text-sm text-white focus:border-[#e6d3b3]/50 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-200">
                Key Features (one per line)
              </label>
              <textarea
                rows={3}
                value={editing.featuresText}
                onChange={(e) =>
                  setEditing((prev) => (prev ? { ...prev, featuresText: e.target.value } : prev))
                }
                className="w-full rounded-xl border border-white/15 bg-[#191d2e] px-3.5 py-2.5 text-sm text-white focus:border-[#e6d3b3]/50 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-200">GitHub URL</label>
              <input
                type="url"
                value={editing.github_url}
                onChange={(e) =>
                  setEditing((prev) => (prev ? { ...prev, github_url: e.target.value } : prev))
                }
                placeholder="https://github.com/mariamgameel/..."
                className="w-full rounded-xl border border-white/15 bg-[#191d2e] px-3.5 py-2.5 text-sm text-white focus:border-[#e6d3b3]/50 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-200">
                Live Demo URL (leave blank if unavailable)
              </label>
              <input
                type="url"
                value={editing.live_demo_url}
                onChange={(e) =>
                  setEditing((prev) => (prev ? { ...prev, live_demo_url: e.target.value } : prev))
                }
                placeholder="https://..."
                className="w-full rounded-xl border border-white/15 bg-[#191d2e] px-3.5 py-2.5 text-sm text-white focus:border-[#e6d3b3]/50 focus:outline-none"
              />
            </div>
          </div>

          <ImageUploadField
            label="Project Thumbnail"
            value={editing.thumbnail_url}
            folder={`projects/${editing.slug || 'thumbnails'}`}
            onChange={(url) =>
              setEditing((prev) => (prev ? { ...prev, thumbnail_url: url } : prev))
            }
            onError={(msg) => notify(msg, 'error')}
          />

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-200">Status</label>
              <select
                value={editing.status}
                onChange={(e) =>
                  setEditing((prev) =>
                    prev ? { ...prev, status: e.target.value as 'draft' | 'published' } : prev,
                  )
                }
                className="w-full rounded-xl border border-white/15 bg-[#191d2e] px-3.5 py-2.5 text-sm text-white focus:border-[#e6d3b3]/50 focus:outline-none"
              >
                <option value="draft">Draft (Private)</option>
                <option value="published">Published (Public)</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-200">
                Display Order
              </label>
              <input
                type="number"
                min={0}
                value={editing.display_order}
                onChange={(e) =>
                  setEditing((prev) =>
                    prev ? { ...prev, display_order: Number(e.target.value) || 0 } : prev,
                  )
                }
                className="w-full rounded-xl border border-white/15 bg-[#191d2e] px-3.5 py-2.5 text-sm text-white focus:border-[#e6d3b3]/50 focus:outline-none"
              />
            </div>

            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 text-xs text-slate-200">
                <input
                  type="checkbox"
                  checked={editing.is_featured}
                  onChange={(e) =>
                    setEditing((prev) =>
                      prev ? { ...prev, is_featured: e.target.checked } : prev,
                    )
                  }
                  className="rounded border-white/25 bg-[#191d2e]"
                />
                <span>Mark as Featured Project</span>
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-white/10 pt-4">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-xl border border-white/15 px-4 py-2 text-sm text-slate-200 hover:bg-white/10"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl border border-[#e6d3b3]/50 bg-[#a79cc8]/30 px-5 py-2 text-sm font-medium text-white transition hover:bg-[#a79cc8]/45 disabled:opacity-50"
            >
              <Save className="h-4 w-4 text-[#e6d3b3]" />
              <span>{saving ? 'Saving...' : 'Save Project'}</span>
            </button>
          </div>

          {/* Multi-Screenshot Uploader (Available once project has an ID) */}
          <div className="border-t border-white/10 pt-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-white">Application Screenshots</h3>
                <p className="text-xs text-slate-400">
                  {editing.id
                    ? 'Upload multiple real screenshots and arrange their gallery order.'
                    : 'Save this project first to enable multi-screenshot uploads.'}
                </p>
              </div>

              {editing.id && (
                <div>
                  <input
                    ref={screenshotInputRef}
                    type="file"
                    multiple
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleUploadScreenshots}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={uploadingShots}
                    onClick={() => screenshotInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#e6d3b3]/45 bg-[#e6d3b3]/10 px-4 py-2 text-xs font-medium text-[#f1e5ce] hover:bg-[#e6d3b3]/20 disabled:opacity-50"
                  >
                    <ImagePlus className="h-3.5 w-3.5" />
                    <span>{uploadingShots ? 'Uploading...' : 'Upload Screenshots'}</span>
                  </button>
                </div>
              )}
            </div>

            {activeScreenshots.length > 0 && (
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {activeScreenshots.map((shot, idx) => (
                  <div
                    key={shot.id}
                    className="rounded-xl border border-white/15 bg-[#191d2e] p-3"
                  >
                    <img
                      src={shot.image_url}
                      alt={shot.caption || 'Project screenshot'}
                      className="aspect-[16/10] w-full rounded-lg object-cover"
                    />
                    <p className="mt-2 truncate text-xs text-slate-200">
                      {shot.caption || `Screenshot #${idx + 1}`}
                    </p>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMoveScreenshot(idx, -1)}
                          className="rounded border border-white/10 p-1 text-slate-300 hover:bg-white/10 disabled:opacity-30"
                        >
                          <ArrowUp className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === activeScreenshots.length - 1}
                          onClick={() => handleMoveScreenshot(idx, 1)}
                          className="rounded border border-white/10 p-1 text-slate-300 hover:bg-white/10 disabled:opacity-30"
                        >
                          <ArrowDown className="h-3 w-3" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteScreenshot(shot.id)}
                        className="rounded p-1 text-rose-300 hover:bg-rose-500/15"
                        aria-label="Remove screenshot"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </form>
      )}

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title="Delete Project"
        description={`Are you sure you want to delete "${confirmDelete?.title}"? This also removes its screenshot entries.`}
        busy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
}

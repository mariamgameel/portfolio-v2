import { optimizeImageForUpload } from '../lib/media';
import { supabase } from '../lib/supabase';
import { validateImageFile, validatePdfFile } from '../lib/validators';
import type {
  Certification,
  Education,
  Experience,
  Project,
  ProjectScreenshot,
  SiteProfile,
  Skill,
} from '../types/portfolio';

function requireSupabase() {
  if (!supabase) {
    throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.');
  }
  return supabase;
}

export async function verifyAdminAccess(userId: string): Promise<boolean> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('admin_users')
    .select('user_id')
    .eq('user_id', userId)
    .maybeSingle();

  if (error || !data) return false;
  return true;
}

export async function fetchAllAdminData() {
  const client = requireSupabase();
  const [profileRes, projectsRes, skillsRes, expRes, eduRes, certRes] = await Promise.all([
    client.from('site_profile').select('*').limit(1).maybeSingle(),
    client
      .from('projects')
      .select('*, screenshots:project_screenshots(*)')
      .order('display_order', { ascending: true }),
    client.from('skills').select('*').order('display_order', { ascending: true }),
    client.from('experiences').select('*').order('display_order', { ascending: true }),
    client.from('education').select('*').order('display_order', { ascending: true }),
    client.from('certifications').select('*').order('display_order', { ascending: true }),
  ]);

  for (const res of [profileRes, projectsRes, skillsRes, expRes, eduRes, certRes]) {
    if (res.error) throw new Error(res.error.message);
  }

  const projects = ((projectsRes.data ?? []) as Array<Project & { screenshots?: ProjectScreenshot[] }>).map(
    (project) => ({
      ...project,
      screenshots: [...(project.screenshots ?? [])].sort((a, b) => a.display_order - b.display_order),
    }),
  );

  return {
    profile: profileRes.data as SiteProfile | null,
    projects,
    skills: (skillsRes.data ?? []) as Skill[],
    experiences: (expRes.data ?? []) as Experience[],
    education: (eduRes.data ?? []) as Education[],
    certifications: (certRes.data ?? []) as Certification[],
  };
}

export async function saveSiteProfile(id: string | undefined, payload: Partial<SiteProfile>) {
  const client = requireSupabase();
  if (id) {
    const { data, error } = await client
      .from('site_profile')
      .update(payload)
      .eq('id', id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as SiteProfile;
  }
  const { data, error } = await client.from('site_profile').insert(payload).select().single();
  if (error) throw new Error(error.message);
  return data as SiteProfile;
}

export async function upsertProject(
  id: string | undefined,
  payload: Omit<Project, 'id' | 'created_at' | 'updated_at' | 'screenshots'>,
) {
  const client = requireSupabase();
  if (payload.is_featured) {
    await client.from('projects').update({ is_featured: false }).neq('id', id ?? '00000000-0000-0000-0000-000000000000');
  }

  if (id) {
    const { data, error } = await client
      .from('projects')
      .update(payload)
      .eq('id', id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as Project;
  }

  const { data, error } = await client.from('projects').insert(payload).select().single();
  if (error) throw new Error(error.message);
  return data as Project;
}

export async function deleteProject(id: string) {
  const client = requireSupabase();
  const { error } = await client.from('projects').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function reorderProjects(orderedIds: string[]) {
  const client = requireSupabase();
  await Promise.all(
    orderedIds.map((id, index) =>
      client.from('projects').update({ display_order: index + 1 }).eq('id', id),
    ),
  );
}

export async function addProjectScreenshot(
  projectId: string,
  imageUrl: string,
  caption: string,
  displayOrder: number,
) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('project_screenshots')
    .insert({ project_id: projectId, image_url: imageUrl, caption, display_order: displayOrder })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as ProjectScreenshot;
}

export async function updateScreenshotOrder(screenshots: ProjectScreenshot[]) {
  const client = requireSupabase();
  await Promise.all(
    screenshots.map((shot, idx) =>
      client
        .from('project_screenshots')
        .update({ display_order: idx + 1, caption: shot.caption })
        .eq('id', shot.id),
    ),
  );
}

export async function deleteProjectScreenshot(id: string) {
  const client = requireSupabase();
  const { error } = await client.from('project_screenshots').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function upsertSkill(id: string | undefined, payload: Omit<Skill, 'id' | 'updated_at'>) {
  const client = requireSupabase();
  const query = id
    ? client.from('skills').update(payload).eq('id', id).select().single()
    : client.from('skills').insert(payload).select().single();
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data as Skill;
}

export async function deleteSkill(id: string) {
  const client = requireSupabase();
  const { error } = await client.from('skills').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function upsertExperience(
  id: string | undefined,
  payload: Omit<Experience, 'id' | 'updated_at'>,
) {
  const client = requireSupabase();
  const query = id
    ? client.from('experiences').update(payload).eq('id', id).select().single()
    : client.from('experiences').insert(payload).select().single();
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data as Experience;
}

export async function deleteExperience(id: string) {
  const client = requireSupabase();
  const { error } = await client.from('experiences').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function upsertEducation(
  id: string | undefined,
  payload: Omit<Education, 'id' | 'updated_at'>,
) {
  const client = requireSupabase();
  const query = id
    ? client.from('education').update(payload).eq('id', id).select().single()
    : client.from('education').insert(payload).select().single();
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data as Education;
}

export async function deleteEducation(id: string) {
  const client = requireSupabase();
  const { error } = await client.from('education').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function upsertCertification(
  id: string | undefined,
  payload: Omit<Certification, 'id' | 'updated_at'>,
) {
  const client = requireSupabase();
  const query = id
    ? client.from('certifications').update(payload).eq('id', id).select().single()
    : client.from('certifications').insert(payload).select().single();
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data as Certification;
}

export async function deleteCertification(id: string) {
  const client = requireSupabase();
  const { error } = await client.from('certifications').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function uploadPortfolioImage(file: File, folder: string): Promise<string> {
  const validationError = validateImageFile(file);
  if (validationError) throw new Error(validationError);

  const client = requireSupabase();
  const optimized = await optimizeImageForUpload(file);
  const ext = optimized.name.split('.').pop()?.toLowerCase() || 'webp';
  const safeFolder = folder.replace(/[^a-z0-9/_-]/gi, '');
  const path = `${safeFolder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error } = await client.storage.from('portfolio-media').upload(path, optimized, {
    cacheControl: '3600',
    upsert: false,
    contentType: optimized.type,
  });

  if (error) throw new Error(error.message);

  const { data } = client.storage.from('portfolio-media').getPublicUrl(path);
  return data.publicUrl;
}

export async function uploadCvPdf(file: File): Promise<{ url: string; filename: string }> {
  const validationError = validatePdfFile(file);
  if (validationError) throw new Error(validationError);

  const client = requireSupabase();
  const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const path = `cv/${Date.now()}-${cleanName}`;

  const { error } = await client.storage.from('portfolio-docs').upload(path, file, {
    cacheControl: '3600',
    upsert: false,
    contentType: 'application/pdf',
  });

  if (error) throw new Error(error.message);

  const { data } = client.storage.from('portfolio-docs').getPublicUrl(path);
  return { url: data.publicUrl, filename: file.name };
}

import { SEED_FALLBACK_DATA } from '../data/seedFallback';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type {
  Certification,
  Education,
  Experience,
  PortfolioData,
  Project,
  ProjectScreenshot,
  SiteProfile,
  Skill,
} from '../types/portfolio';

export async function fetchPublicPortfolio(includeDrafts = false): Promise<PortfolioData> {
  if (!isSupabaseConfigured || !supabase) {
    return SEED_FALLBACK_DATA;
  }

  try {
    const projectsQuery = supabase
      .from('projects')
      .select('*, screenshots:project_screenshots(*)')
      .order('display_order', { ascending: true });

    if (!includeDrafts) {
      projectsQuery.eq('status', 'published');
    }

    const [profileRes, projectsRes, skillsRes, expRes, eduRes, certRes] = await Promise.all([
      supabase.from('site_profile').select('*').limit(1).maybeSingle(),
      projectsQuery,
      supabase.from('skills').select('*').order('display_order', { ascending: true }),
      supabase.from('experiences').select('*').order('display_order', { ascending: true }),
      supabase.from('education').select('*').order('display_order', { ascending: true }),
      supabase.from('certifications').select('*').order('display_order', { ascending: true }),
    ]);

    const hasError =
      profileRes.error ||
      projectsRes.error ||
      skillsRes.error ||
      expRes.error ||
      eduRes.error ||
      certRes.error;

    if (hasError || !profileRes.data) {
      return SEED_FALLBACK_DATA;
    }

    const projects = ((projectsRes.data ?? []) as Array<Project & { screenshots?: ProjectScreenshot[] }>).map(
      (project) => ({
        ...project,
        technologies: project.technologies ?? [],
        key_features: project.key_features ?? [],
        screenshots: [...(project.screenshots ?? [])].sort((a, b) => a.display_order - b.display_order),
      }),
    );

    const filterPublished = <T extends { published: boolean }>(rows: T[] | null): T[] => {
      const list = rows ?? [];
      return includeDrafts ? list : list.filter((row) => row.published);
    };

    return {
      source: 'supabase',
      profile: profileRes.data as SiteProfile,
      projects,
      skills: filterPublished(skillsRes.data as Skill[] | null),
      experiences: filterPublished(expRes.data as Experience[] | null),
      education: filterPublished(eduRes.data as Education[] | null),
      certifications: filterPublished(certRes.data as Certification[] | null),
    };
  } catch {
    return SEED_FALLBACK_DATA;
  }
}

export type SkillCategory =
  | 'Programming Languages'
  | 'Frontend Development'
  | 'Backend Development'
  | 'Databases'
  | 'Tools & Technologies';

export const SKILL_CATEGORIES: SkillCategory[] = [
  'Programming Languages',
  'Frontend Development',
  'Backend Development',
  'Databases',
  'Tools & Technologies',
];

export interface ExtraLink {
  label: string;
  url: string;
}

export interface SiteProfile {
  id: string;
  display_name: string;
  role_title: string;
  headline: string;
  short_intro: string;
  about_story: string;
  engineering_approach: string;
  currently_exploring: string;
  portrait_url: string;
  email: string;
  phone: string;
  linkedin_url: string;
  github_url: string;
  extra_links: ExtraLink[];
  cv_file_url: string;
  cv_filename: string;
  cv_updated_at: string | null;
  calm_mode_default: boolean;
  published: boolean;
  updated_at?: string;
}

export interface ProjectScreenshot {
  id: string;
  project_id: string;
  image_url: string;
  caption: string;
  display_order: number;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  short_description: string;
  full_description: string;
  problem_statement: string;
  challenges_solutions: string;
  technologies: string[];
  key_features: string[];
  thumbnail_url: string;
  github_url: string;
  live_demo_url: string;
  status: 'draft' | 'published';
  is_featured: boolean;
  display_order: number;
  created_at?: string;
  updated_at?: string;
  screenshots?: ProjectScreenshot[];
}

export interface Skill {
  id: string;
  name: string;
  category: SkillCategory;
  subgroup: string;
  display_order: number;
  published: boolean;
  updated_at?: string;
}

export interface Experience {
  id: string;
  role: string;
  organization: string;
  employment_type: string;
  start_date: string;
  end_date: string;
  description: string;
  highlights: string[];
  display_order: number;
  published: boolean;
  updated_at?: string;
}

export interface Education {
  id: string;
  degree: string;
  institution: string;
  start_year: string;
  end_year: string;
  description: string;
  highlights: string[];
  display_order: number;
  published: boolean;
  updated_at?: string;
}

export interface Certification {
  id: string;
  title: string;
  issuer: string;
  issue_date: string;
  credential_url: string;
  image_url: string;
  category: string;
  display_order: number;
  published: boolean;
  updated_at?: string;
}

export interface PortfolioData {
  profile: SiteProfile;
  projects: Project[];
  skills: Skill[];
  experiences: Experience[];
  education: Education[];
  certifications: Certification[];
  source: 'supabase' | 'fallback';
}

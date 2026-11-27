import { Suspense, lazy, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AboutSection } from '../components/public/AboutSection';
import { CertificationsSection } from '../components/public/CertificationsSection';
import { ContactSection } from '../components/public/ContactSection';
import { DestinationIndicator } from '../components/public/DestinationIndicator';
import { FeaturedProjectShowcase } from '../components/public/FeaturedProjectShowcase';
import { HeroSection } from '../components/public/HeroSection';
import { JourneyTimeline } from '../components/public/JourneyTimeline';
import { Navbar } from '../components/public/Navbar';
import { ProjectDetailModal } from '../components/public/ProjectDetailModal';
import { SkillsSection } from '../components/public/SkillsSection';
import { useAuth } from '../context/AuthContext';
import { useWorldTheme } from '../context/ThemeContext';
import { SEED_FALLBACK_DATA } from '../data/seedFallback';
import { fetchPublicPortfolio } from '../services/portfolioApi';
import type { PortfolioData, Project } from '../types/portfolio';

const EnchantedWorldCanvas = lazy(() => import('../components/three/EnchantedWorldCanvas'));

export function PublicPortfolioPage() {
  const [searchParams] = useSearchParams();
  const { isAdmin } = useAuth();
  const { mode, toggleMode } = useWorldTheme();
  const previewMode = searchParams.get('preview') === 'true' && isAdmin;

  const [data, setData] = useState<PortfolioData>(SEED_FALLBACK_DATA);
  const [activeProjectIndex, setActiveProjectIndex] = useState(0);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [activeDestinationIndex, setActiveDestinationIndex] = useState(0);
  const [calmMode, setCalmMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    let active = true;
    fetchPublicPortfolio(previewMode).then((loaded) => {
      if (!active) return;
      setData(loaded);
      const featuredIdx = loaded.projects.findIndex((p) => p.is_featured);
      setActiveProjectIndex(featuredIdx >= 0 ? featuredIdx : 0);
      if (
        loaded.profile.calm_mode_default &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        setCalmMode(true);
      }
    });
    return () => {
      active = false;
    };
  }, [previewMode]);

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: calmMode ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      {/* Lazy-loaded 3D Sky, Moon/Sun & 7-Island Journey World (z-0) */}
      <Suspense
        fallback={
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-0 bg-[linear-gradient(180deg,#272d4a_0%,#5d5882_48%,#a893a6_100%)]"
          />
        }
      >
        <EnchantedWorldCanvas
          calmMode={calmMode}
          mode={mode}
          onDestinationChange={setActiveDestinationIndex}
        />
      </Suspense>

      {/* Foreground Content Layer (z-10) */}
      <div className="relative z-10">
        <Navbar
          displayName={data.profile.display_name}
          mode={mode}
          onToggleMode={toggleMode}
          calmMode={calmMode}
          onToggleCalmMode={() => setCalmMode((prev) => !prev)}
          previewMode={previewMode}
        />

        <main>
          <HeroSection
            profile={data.profile}
            projects={data.projects}
            activeProjectIndex={activeProjectIndex}
            calmMode={calmMode}
            onSelectProjectIndex={setActiveProjectIndex}
            onExploreWork={() => scrollToSection('projects')}
            onOpenProject={setSelectedProject}
          />

          <AboutSection profile={data.profile} />

          <SkillsSection skills={data.skills} />

          <FeaturedProjectShowcase
            projects={data.projects}
            activeIndex={activeProjectIndex}
            onSelectIndex={setActiveProjectIndex}
            calmMode={calmMode}
            onSelectProjectDetails={setSelectedProject}
          />

          <JourneyTimeline experiences={data.experiences} education={data.education} />

          <CertificationsSection certifications={data.certifications} />

          <ContactSection profile={data.profile} />
        </main>
      </div>

      <DestinationIndicator
        activeIndex={activeDestinationIndex}
        calmMode={calmMode}
        onJumpToSection={scrollToSection}
      />

      <ProjectDetailModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
}

import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastProvider } from '../components/ui/Toast';
import { AuthProvider } from '../context/AuthContext';
import { ThemeProvider } from '../context/ThemeContext';
import { PublicPortfolioPage } from '../pages/PublicPortfolioPage';
import { ProtectedRoute } from './ProtectedRoute';

const AdminLayout = lazy(() =>
  import('../components/admin/AdminLayout').then((m) => ({ default: m.AdminLayout })),
);
const AdminLoginPage = lazy(() =>
  import('../pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage })),
);
const OverviewPage = lazy(() =>
  import('../pages/admin/OverviewPage').then((m) => ({ default: m.OverviewPage })),
);
const AboutManagerPage = lazy(() =>
  import('../pages/admin/AboutManagerPage').then((m) => ({ default: m.AboutManagerPage })),
);
const ProjectsManagerPage = lazy(() =>
  import('../pages/admin/ProjectsManagerPage').then((m) => ({ default: m.ProjectsManagerPage })),
);
const SkillsManagerPage = lazy(() =>
  import('../pages/admin/SkillsManagerPage').then((m) => ({ default: m.SkillsManagerPage })),
);
const JourneyManagerPage = lazy(() =>
  import('../pages/admin/JourneyManagerPage').then((m) => ({ default: m.JourneyManagerPage })),
);
const CertificationsManagerPage = lazy(() =>
  import('../pages/admin/CertificationsManagerPage').then((m) => ({
    default: m.CertificationsManagerPage,
  })),
);
const ContactManagerPage = lazy(() =>
  import('../pages/admin/ContactManagerPage').then((m) => ({ default: m.ContactManagerPage })),
);
const CvManagerPage = lazy(() =>
  import('../pages/admin/CvManagerPage').then((m) => ({ default: m.CvManagerPage })),
);
const SettingsPage = lazy(() =>
  import('../pages/admin/SettingsPage').then((m) => ({ default: m.SettingsPage })),
);

function RouteLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#1b1f30] text-sm text-slate-300">
      Loading...
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <ToastProvider>
            <Suspense fallback={<RouteLoading />}>
              <Routes>
                <Route path="/" element={<PublicPortfolioPage />} />
                <Route path="/admin/login" element={<AdminLoginPage />} />

                <Route element={<ProtectedRoute />}>
                  <Route path="/admin" element={<AdminLayout />}>
                    <Route index element={<OverviewPage />} />
                    <Route path="about" element={<AboutManagerPage />} />
                    <Route path="projects" element={<ProjectsManagerPage />} />
                    <Route path="skills" element={<SkillsManagerPage />} />
                    <Route path="experience" element={<JourneyManagerPage mode="experience" />} />
                    <Route path="education" element={<JourneyManagerPage mode="education" />} />
                    <Route path="certifications" element={<CertificationsManagerPage />} />
                    <Route path="contact" element={<ContactManagerPage />} />
                    <Route path="cv" element={<CvManagerPage />} />
                    <Route path="settings" element={<SettingsPage />} />
                  </Route>
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </ToastProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
export default App;

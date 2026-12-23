import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { useSmoothScroll, scrollToTop } from '@/lib/scroll';
import { Navbar } from '@/components/nav/Navbar';
import { Footer } from '@/components/footer/Footer';
import { LoadingGate } from '@/components/LoadingGate';
import Landing from '@/pages/Landing';

const Dashboard = lazy(() => import('@/pages/Dashboard'));
const DataFilter = lazy(() => import('@/pages/DataFilter'));
const Spdk = lazy(() => import('@/pages/Spdk'));
const SpdkGuru = lazy(() => import('@/pages/SpdkGuru'));
const Organisasi = lazy(() => import('@/pages/Organisasi'));
const Hubungi = lazy(() => import('@/pages/Hubungi'));
const NotFound = lazy(() => import('@/pages/NotFound'));
const AdminLogin = lazy(() => import('@/pages/admin/Login'));
const AdminApp = lazy(() => import('@/pages/admin/AdminApp'));

function RouteFallback() {
  return (
    <div className="grid min-h-[70svh] place-items-center" role="status" aria-live="polite">
      <span className="eyebrow">Memuatkan…</span>
    </div>
  );
}

function ScrollReset() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        el.scrollIntoView({ block: 'start' });
        return;
      }
    }
    scrollToTop();
  }, [pathname, hash]);
  return null;
}

function PublicLayout() {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:text-canvas"
      >
        Langkau ke kandungan
      </a>
      <Navbar />
      <main id="main">
        <Suspense fallback={<RouteFallback />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}

export default function App() {
  useSmoothScroll();

  return (
    <BrowserRouter>
      <LoadingGate />
      <ScrollReset />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Landing />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/datafilter" element={<DataFilter />} />
          <Route path="/spdk" element={<Spdk />} />
          <Route path="/spdk/guru" element={<SpdkGuru />} />
          <Route path="/spdk/status" element={<Navigate to="/spdk?tab=status" replace />} />
          <Route path="/organisasi" element={<Organisasi />} />
          <Route path="/hubungi" element={<Hubungi />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route
          path="/admin/login"
          element={
            <Suspense fallback={<RouteFallback />}>
              <AdminLogin />
            </Suspense>
          }
        />
        <Route
          path="/admin/*"
          element={
            <Suspense fallback={<RouteFallback />}>
              <AdminApp />
            </Suspense>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

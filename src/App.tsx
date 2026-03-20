import { useEffect, useMemo, useState } from 'react';
import PackageConfigPage from './pages/PackageConfigPage';
import AdminPackageRequestsPage from './pages/AdminPackageRequestsPage';
import AdminReviewPackageRequestPage from './pages/AdminReviewPackageRequestPage';
import RoleHeader from './components/RoleHeader';
import { Role } from './types/role';
import PatientFlowPage from './pages/patient/PatientFlowPage';

type AdminView = 'requests' | 'review';

function roleFromQuery(): Role {
  if (typeof window === 'undefined') return 'Doctor';
  const params = new URLSearchParams(window.location.search);
  const rawRole = params.get('role');
  const page = params.get('page');

  if (page === 'admin') return 'Admin';
  if (rawRole === 'admin') return 'Admin';
  if (rawRole === 'doctor') return 'Doctor';
  if (rawRole === 'patient') return 'Patient';
  return 'Doctor';
}

export default function App() {
  const [role, setRole] = useState<Role>(() => roleFromQuery());
  const [adminView, setAdminView] = useState<AdminView>(() => {
    if (typeof window === 'undefined') return 'requests';
    const params = new URLSearchParams(window.location.search);
    return params.get('view') === 'review' ? 'review' : 'requests';
  });
  const [reviewId, setReviewId] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    const params = new URLSearchParams(window.location.search);
    return params.get('id');
  });

  const roleParam = useMemo(() => role.toLowerCase(), [role]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.set('role', roleParam);
    url.searchParams.delete('page');
    window.history.replaceState({}, '', url.toString());
  }, [roleParam]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const syncFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const nextAdminView: AdminView = params.get('view') === 'review' ? 'review' : 'requests';
      setAdminView(nextAdminView);
      setReviewId(params.get('id'));
    };

    window.addEventListener('app:navigate', syncFromUrl);
    window.addEventListener('popstate', syncFromUrl);
    // initial
    syncFromUrl();
    return () => {
      window.removeEventListener('app:navigate', syncFromUrl);
      window.removeEventListener('popstate', syncFromUrl);
    };
  }, []);

  return (
    <div className="min-h-screen">
      <RoleHeader role={role} onChange={setRole} />
      {role === 'Admin' ? (
        adminView === 'review' ? (
          <AdminReviewPackageRequestPage role={role} requestId={reviewId} />
        ) : (
          <AdminPackageRequestsPage role={role} />
        )
      ) : role === 'Patient' ? (
        <PatientFlowPage />
      ) : (
        <PackageConfigPage role={role} />
      )}
    </div>
  );
}


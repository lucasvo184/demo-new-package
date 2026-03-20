import { useEffect, useMemo, useState } from 'react';
import { Role } from '../types/role';
import { getEffectiveRequests, type AdminRequest, type AdminStatus } from './admin/adminRequests';

type TabKey = 'all' | 'pending' | 'approved' | 'rejected';

function statusBadge(status: AdminStatus) {
  if (status === 'Approved') {
    return 'bg-[#E1F5EE] text-[#085041]';
  }
  if (status === 'Rejected') {
    return 'bg-[#FCEBEB] text-[#791F1F]';
  }
  return 'bg-[#FAEEDA] text-[#633806]';
}

function ActionButton(props: {
  role: Role;
  status: AdminStatus;
  onClick?: () => void;
}) {
  const { role, status, onClick } = props;

  if (role === 'Patient') {
    return (
      <button
        type="button"
        disabled
        className="px-3 py-1 border border-outline-variant/40 text-on-surface-variant/70 rounded text-[12px] font-medium opacity-50 cursor-not-allowed"
      >
        View
      </button>
    );
  }

  if (role === 'Doctor') {
    return (
      <button
        type="button"
        onClick={onClick}
        className="px-3 py-1 border border-outline-variant/40 text-on-surface-variant/70 rounded text-[12px] font-medium hover:bg-[#F5F5F3] transition-colors"
      >
        View
      </button>
    );
  }

  // Admin
  if (status === 'Pending') {
    return (
      <button
        type="button"
        onClick={onClick}
        className="px-3 py-1 border border-[#1D9E75] text-[#1D9E75] rounded text-[12px] font-medium hover:bg-[#E1F5EE] transition-colors"
      >
        Review
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className="px-3 py-1 border border-outline-variant/40 text-on-surface-variant/70 rounded text-[12px] font-medium hover:bg-[#F5F5F3] transition-colors"
    >
      View
    </button>
  );
}

export default function AdminPackageRequestsPage(props: { role: Role }) {
  const { role } = props;
  const [activeTab, setActiveTab] = useState<TabKey>('all');
  const [query, setQuery] = useState('');
  const [dateLabel, setDateLabel] = useState('Mar 2026');
  const [pageIndex, setPageIndex] = useState(0); // 0-based
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    const onNav = () => setRefreshTick((t) => t + 1);
    window.addEventListener('app:navigate', onNav);
    return () => window.removeEventListener('app:navigate', onNav);
  }, []);

  const requests = useMemo<AdminRequest[]>(() => getEffectiveRequests(), [refreshTick]);

  const navigateToReview = (id: string) => {
    const url = new URL(window.location.href);
    url.searchParams.set('role', 'admin');
    url.searchParams.set('view', 'review');
    url.searchParams.set('id', id);
    window.history.pushState({}, '', url.toString());
    window.dispatchEvent(new Event('app:navigate'));
  };

  const tabFiltered = useMemo(() => {
    if (activeTab === 'all') return requests;
    if (activeTab === 'pending') return requests.filter((r) => r.status === 'Pending');
    if (activeTab === 'approved') return requests.filter((r) => r.status === 'Approved');
    return requests.filter((r) => r.status === 'Rejected');
  }, [activeTab, requests]);

  const searched = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return tabFiltered;
    return tabFiltered.filter((r) => {
      return (
        r.doctorName.toLowerCase().includes(q) ||
        r.clinicName.toLowerCase().includes(q) ||
        r.packageName.toLowerCase().includes(q) ||
        r.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [query, tabFiltered]);

  const pendingCount = useMemo(
    () => requests.filter((r) => r.status === 'Pending').length,
    [requests],
  );

  const counts = useMemo(() => {
    const total = requests.length;
    const pending = requests.filter((r) => r.status === 'Pending').length;
    const approved = requests.filter((r) => r.status === 'Approved').length;
    const rejected = requests.filter((r) => r.status === 'Rejected').length;
    return { total, pending, approved, rejected };
  }, [requests]);

  const pageSize = 5;
  const total = searched.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(pageIndex, pageCount - 1);
  const pageRows = useMemo(() => {
    const start = page * pageSize;
    return searched.slice(start, start + pageSize);
  }, [page, pageSize, searched]);

  const showingFrom = total === 0 ? 0 : page * pageSize + 1;
  const showingTo = Math.min(total, page * pageSize + pageRows.length);

  return (
    <main className="max-w-[1100px] mx-auto px-4 py-8">
      <header className="flex justify-between items-center mb-[20px]">
        <div>
          <h1 className="text-[22px] font-medium leading-tight">Package requests</h1>
          <p className="text-[13px] text-on-surface-variant/70 mt-0.5">
            Review and approve doctor package configurations
          </p>
        </div>
        <div className="bg-[#FAEEDA] text-[#633806] px-3 py-1 rounded-[20px] text-[12px] font-medium">
          {pendingCount} pending
        </div>
      </header>

      <div className="flex justify-between items-end mb-[16px]">
        {/* Tabs */}
        <nav className="flex gap-6 border-b border-transparent">
          <button
            type="button"
            onClick={() => {
              setActiveTab('all');
              setPageIndex(0);
            }}
            className={`pb-2 text-[13px] font-medium transition-colors ${
              activeTab === 'all' ? 'text-[#1D9E75] border-b-2 border-[#1D9E75]' : 'text-on-surface-variant/60 hover:text-on-surface-variant'
            }`}
          >
            All ({counts.total})
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('pending');
              setPageIndex(0);
            }}
            className={`pb-2 text-[13px] font-medium transition-colors ${
              activeTab === 'pending' ? 'text-[#1D9E75] border-b-2 border-[#1D9E75]' : 'text-on-surface-variant/60 hover:text-on-surface-variant'
            }`}
          >
            Pending ({counts.pending})
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('approved');
              setPageIndex(0);
            }}
            className={`pb-2 text-[13px] font-medium transition-colors ${
              activeTab === 'approved' ? 'text-[#1D9E75] border-b-2 border-[#1D9E75]' : 'text-on-surface-variant/60 hover:text-on-surface-variant'
            }`}
          >
            Approved ({counts.approved})
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('rejected');
              setPageIndex(0);
            }}
            className={`pb-2 text-[13px] font-medium transition-colors ${
              activeTab === 'rejected' ? 'text-[#1D9E75] border-b-2 border-[#1D9E75]' : 'text-on-surface-variant/60 hover:text-on-surface-variant'
            }`}
          >
            Rejected ({counts.rejected})
          </button>
        </nav>

        {/* Search and Date */}
        <div className="flex items-center gap-2">
          <div className="relative">
            <input
              className="w-[200px] h-9 text-[13px] bg-[#F5F5F3] border-none rounded-lg px-3 focus:ring-1 focus:ring-[#1D9E75] transition-all"
              placeholder="Search doctor, package..."
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPageIndex(0);
              }}
            />
          </div>
          <button
            type="button"
            className="flex items-center gap-2 h-9 px-3 border border-outline-variant/30 rounded-lg text-[13px] font-medium text-on-surface hover:bg-[#F5F5F3] transition-colors"
            onClick={() => {
              const options = ['Mar 2026', 'Feb 2026', 'Jan 2026'];
              const idx = options.indexOf(dateLabel);
              const next = options[(idx + 1 + options.length) % options.length];
              setDateLabel(next);
              setPageIndex(0);
              window.alert(`Đang lọc tháng: ${next}`);
            }}
          >
            {dateLabel}
            <span className="material-symbols-outlined text-[16px]">expand_more</span>
          </button>
        </div>
      </div>

      {/* DATA TABLE */}
      <div className="border-[0.5px] border-[#E5E5E3] rounded-xl overflow-hidden bg-white">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-[#F5F5F3] h-10">
              <th className="w-[220px] text-left px-4 text-[11px] font-medium text-on-surface-variant/70 uppercase tracking-wider">
                Doctor
              </th>
              <th className="text-left px-4 text-[11px] font-medium text-on-surface-variant/70 uppercase tracking-wider">
                Package name
              </th>
              <th className="w-[80px] text-center px-4 text-[11px] font-medium text-on-surface-variant/70 uppercase tracking-wider">
                Tiers
              </th>
              <th className="w-[160px] text-left px-4 text-[11px] font-medium text-on-surface-variant/70 uppercase tracking-wider">
                Price range
              </th>
              <th className="w-[110px] text-left px-4 text-[11px] font-medium text-on-surface-variant/70 uppercase tracking-wider">
                Submitted
              </th>
              <th className="w-[110px] text-center px-4 text-[11px] font-medium text-on-surface-variant/70 uppercase tracking-wider">
                Status
              </th>
              <th className="w-[90px] text-center px-4 text-[11px] font-medium text-on-surface-variant/70 uppercase tracking-wider">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E5E3]">
            {pageRows.map((r) => (
              <tr key={r.id} className="h-16 hover:bg-[#F9F9F8] transition-colors">
                <td className="px-4">
                  <div className="flex items-center gap-[10px]">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-[12px] font-medium ${
                        r.status === 'Approved'
                          ? 'bg-[#E1F5EE] text-[#085041]'
                          : r.status === 'Rejected'
                            ? 'bg-[#FCEBEB] text-[#791F1F]'
                            : 'bg-[#E1F5EE] text-[#085041]'
                      }`}
                    >
                      {r.doctorInitials}
                    </div>
                    <div>
                      <div className="text-[13px] font-medium">{r.doctorName}</div>
                      <div className="text-[11px] text-on-surface-variant/60">{r.clinicName}</div>
                    </div>
                  </div>
                </td>
                <td className="px-4">
                  <div>
                    <div className="text-[13px] font-medium">{r.packageName}</div>
                    <div className="flex gap-1 mt-1">
                      {r.tags.map((tag) => (
                        <span
                          key={tag}
                          className="bg-[#F1EFE8] text-[#5F5E5A] px-1.5 py-0.5 rounded text-[10px]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </td>
                <td className="px-4 text-center">
                  <div className="text-[13px]">{r.tiersCount}</div>
                  <div className="text-[10px] text-on-surface-variant/60">kỳ hạn</div>
                </td>
                <td className="px-4">
                  <div className="text-[13px]">{r.basePriceText}</div>
                  <div className="text-[10px] text-on-surface-variant/60">base price</div>
                </td>
                <td className="px-4">
                  <div className="text-[13px]">{r.submittedText}</div>
                  <div className="text-[10px] text-on-surface-variant/60">{r.submittedAgoText}</div>
                </td>
                <td className="px-4 text-center">
                  <span className={`px-[10px] py-[3px] rounded-[20px] text-[12px] font-medium ${statusBadge(r.status)}`}>
                    {r.status}
                  </span>
                </td>
                <td className="px-4 text-center">
                  <ActionButton
                    role={role}
                    status={r.status}
                    onClick={() => navigateToReview(r.id)}
                  />
                </td>
              </tr>
            ))}
            {pageRows.length === 0 ? (
              <tr className="h-16">
                <td colSpan={7} className="px-4 text-[13px] text-on-surface-variant/70">
                  Không có dữ liệu phù hợp.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      {/* PAGINATION BAR */}
      <footer className="flex justify-between items-center mt-[16px]">
        <div className="text-[12px] text-on-surface-variant/60">
          Showing {showingFrom}–{showingTo} of {total} requests
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setPageIndex((p) => Math.max(0, p - 1))}
            className="w-8 h-8 flex items-center justify-center border border-outline-variant/30 rounded-lg hover:bg-[#F5F5F3] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={page === 0}
          >
            <span className="material-symbols-outlined text-[16px]">chevron_left</span>
          </button>
          <div className="flex items-center gap-1 mx-2">
            {[0, 1, 2].map((idx) => {
              const isActive = page === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={idx >= pageCount}
                  onClick={() => setPageIndex(idx)}
                  className={`w-8 h-8 flex items-center justify-center text-[13px] font-medium rounded-lg transition-colors ${
                    isActive ? 'text-[#1D9E75] bg-[#E1F5EE]' : 'text-on-surface-variant hover:bg-[#F5F5F3]'
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => setPageIndex((p) => Math.min(pageCount - 1, p + 1))}
            className="w-8 h-8 flex items-center justify-center border border-outline-variant/30 rounded-lg hover:bg-[#F5F5F3] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={page >= pageCount - 1}
          >
            <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          </button>
        </div>
      </footer>
    </main>
  );
}


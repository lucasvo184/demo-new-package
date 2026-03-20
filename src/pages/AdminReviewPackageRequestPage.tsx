import { useEffect, useMemo, useState } from 'react';
import { getEffectiveRequestById, setRequestStatus, type AdminRequest, type AdminStatus } from './admin/adminRequests';
import { Role } from '../types/role';

type TierDetail = {
  id: string;
  title: string;
  isOpenByDefault?: boolean;
  fields: {
    packageName: string;
    price: string;
    desc: string;
    frequency: string;
    minutesCall: string;
    apptType: string;
    devices: string;
  };
};

function classForStatus(status: AdminStatus) {
  if (status === 'Approved') return 'bg-[#E1F5EE] text-[#085041]';
  if (status === 'Rejected') return 'bg-[#FCEBEB] text-[#791F1F]';
  return 'bg-[#FAEEDA] text-[#633806]';
}

export default function AdminReviewPackageRequestPage(props: {
  requestId: string | null;
  role: Role; // always Admin, but keep for consistency
}) {
  const { requestId } = props;
  const request = useMemo<AdminRequest | undefined>(() => getEffectiveRequestById(requestId), [requestId]);

  const NOTES_KEY = 'clinicalArchitect.adminReview.notes.v1';
  const [notes, setNotes] = useState('');
  const [notesSavedAt, setNotesSavedAt] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [expandedTierId, setExpandedTierId] = useState<string>('1m');

  useEffect(() => {
    setExpandedTierId('1m');
    setNotes('');
    setNotesSavedAt(null);
    if (!requestId) return;
    try {
      const raw = window.localStorage.getItem(NOTES_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Record<string, { notes: string; savedAt: number }>;
      const entry = parsed[requestId];
      if (!entry) return;
      setNotes(entry.notes);
      setNotesSavedAt(entry.savedAt);
    } catch {
      // ignore
    }
  }, [requestId]);

  const tiers = useMemo<TierDetail[]>(
    () => [
      {
        id: '1m',
        title: '1 tháng',
        isOpenByDefault: true,
        fields: {
          packageName: 'Gói Tim Mạch 1 Tháng',
          price: '720.000đ',
          desc: 'Theo dõi sức khỏe tim mạch định kỳ 30 ngày với hỗ trợ từ thiết bị đeo thông minh.',
          frequency: '3 lần / ngày',
          minutesCall: '30 phút / tháng',
          apptType: 'Online / Offline available',
          devices: 'Corsano, Fora 6',
        },
      },
      {
        id: '3m',
        title: '3 tháng',
        fields: {
          packageName: '',
          price: '',
          desc: '',
          frequency: '',
          minutesCall: '',
          apptType: '',
          devices: '',
        },
      },
      {
        id: '6m',
        title: '6 tháng',
        fields: {
          packageName: '',
          price: '',
          desc: '',
          frequency: '',
          minutesCall: '',
          apptType: '',
          devices: '',
        },
      },
      {
        id: '12m',
        title: '12 tháng',
        fields: {
          packageName: '',
          price: '',
          desc: '',
          frequency: '',
          minutesCall: '',
          apptType: '',
          devices: '',
        },
      },
    ],
    [],
  );

  const saveNotes = () => {
    if (!requestId) return;
    try {
      const raw = window.localStorage.getItem(NOTES_KEY);
      const parsed = raw ? (JSON.parse(raw) as Record<string, { notes: string; savedAt: number }>) : {};
      parsed[requestId] = { notes, savedAt: Date.now() };
      window.localStorage.setItem(NOTES_KEY, JSON.stringify(parsed));
      setNotesSavedAt(Date.now());
      window.alert('Đã lưu ghi chú');
    } catch {
      window.alert('Không thể lưu ghi chú');
    }
  };

  const backToList = () => {
    const url = new URL(window.location.href);
    url.searchParams.set('role', 'admin');
    url.searchParams.delete('view');
    url.searchParams.delete('id');
    window.history.pushState({}, '', url.toString());
    window.dispatchEvent(new Event('app:navigate'));
  };

  const canApprove = request?.status === 'Pending' && !submitting;
  const canReject = request?.status === 'Pending' && !submitting;

  const approve = async () => {
    if (!request) return;
    if (!canApprove) return;
    const ok = window.confirm('Approve package?');
    if (!ok) return;
    saveNotes();
    setSubmitting(true);
    await new Promise((r) => window.setTimeout(r, 700));
    setRequestStatus(request.id, 'Approved');
    setSubmitting(false);
    backToList();
  };

  const reject = async () => {
    if (!request) return;
    if (!canReject) return;
    const reason = window.prompt('Nhập lý do từ chối:', 'Missing device configuration...');
    if (reason === null) return; // cancelled
    saveNotes();
    setSubmitting(true);
    await new Promise((r) => window.setTimeout(r, 700));
    setRequestStatus(request.id, 'Rejected');
    setSubmitting(false);
    backToList();
  };

  if (!request) {
    return (
      <main className="max-w-[1100px] mx-auto py-12 px-6">
        <div className="text-[14px] text-on-surface-variant/70">Không tìm thấy request.</div>
        <div className="mt-4">
          <button
            type="button"
            onClick={backToList}
            className="bg-primary text-white text-[14px] font-medium px-8 py-2 rounded-[6px]"
          >
            Quay lại
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-[1100px] mx-auto py-12 px-6 bg-surface min-h-screen">
      {/* TOP BAR */}
      <header className="flex justify-between items-end mb-8">
        <div>
          <button
            type="button"
            className="text-[13px] text-on-surface-variant flex items-center gap-1 hover:text-primary transition-colors"
            onClick={backToList}
          >
            <span className="material-symbols-outlined text-sm">arrow_back</span>
            Package requests
          </button>
          <h1 className="text-[22px] font-medium mt-1">Review package request</h1>
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            disabled={!canReject}
            className="px-6 py-2.5 rounded-lg border-[0.5px] border-tertiary text-tertiary font-medium text-sm hover:bg-error-container transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={reject}
          >
            Reject
          </button>
          <button
            type="button"
            disabled={!canApprove}
            className="px-6 py-2.5 rounded-lg bg-primary text-on-primary font-medium text-sm hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={approve}
          >
            Approve
          </button>
        </div>
      </header>

      <div className="grid grid-cols-12 gap-6">
        {/* LEFT COLUMN (65%) */}
        <div className="col-span-8 flex flex-col gap-6">
          {/* DOCTOR INFO CARD */}
          <section className="bg-surface-container-lowest thin-border rounded-xl p-6 flex items-start gap-4">
            <div className="w-16 h-16 rounded-full bg-secondary-container flex items-center justify-center text-on-secondary-container font-semibold text-xl">
              {request.doctorInitials}
            </div>
            <div className="flex-1">
              <div className="flex justify-between items-start">
                <h2 className="text-lg font-semibold">{request.doctorName}</h2>
                <span className="text-sm text-on-surface-variant/70">Submitted {request.submittedText}</span>
              </div>
              <p className="text-on-surface-variant text-sm mt-0.5">
                Nội tổng quát · {request.clinicName}
              </p>
              <div className="flex items-center gap-2 mt-2">
                <span className="material-symbols-outlined text-[18px] text-[#F57C00]" style={{ fontVariationSettings: "'FILL' 1" }}>
                  star
                </span>
                <span className="font-medium text-sm">4.8</span>
              </div>
            </div>
          </section>

          {/* PACKAGE OVERVIEW CARD */}
          <section className="bg-surface-container-lowest thin-border rounded-xl p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-base font-semibold">{request.packageName} (Tổng quát)</h3>
              <div className="flex gap-2">
                {request.tags.map((t) => (
                  <span
                    key={t}
                    className="px-3 py-1 bg-secondary-container text-on-secondary-fixed-variant text-xs font-medium rounded-full"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-px bg-outline-variant/20">
              <div className="bg-surface-container-lowest p-4">
                <p className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">
                  Tiers
                </p>
                <p className="text-sm font-medium">{request.tiersCount} active tiers</p>
              </div>
              <div className="bg-surface-container-lowest p-4">
                <p className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">
                  Price Range
                </p>
                <p className="text-sm font-medium">{request.basePriceText}</p>
              </div>
              <div className="bg-surface-container-lowest p-4 border-t-[0.5px] border-outline-variant/20">
                <p className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">
                  Devices
                </p>
                <p className="text-sm font-medium">Corsano · Fora 6</p>
              </div>
              <div className="bg-surface-container-lowest p-4 border-t-[0.5px] border-outline-variant/20">
                <p className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider mb-1">
                  Frequency
                </p>
                <p className="text-sm font-medium">3 times/day</p>
              </div>
            </div>
          </section>

          {/* TIER DETAIL CARDS */}
          <section className="flex flex-col gap-4">
            <h3 className="text-[11px] font-bold text-on-surface-variant uppercase tracking-widest px-1">
              Cấu hình từng kỳ hạn
            </h3>

            {tiers.map((tier) => {
              const isOpen = tier.id === expandedTierId;
              if (isOpen) {
                const f = tier.fields;
                return (
                  <div
                    key={tier.id}
                    className="bg-surface-container-lowest thin-border rounded-xl overflow-hidden"
                  >
                    <button
                      type="button"
                      className="p-4 flex justify-between items-center bg-surface-container-low border-b-[0.5px] border-outline-variant/30"
                      onClick={() => setExpandedTierId(tier.id)}
                    >
                      <span className="font-medium">{tier.title}</span>
                      <span className="material-symbols-outlined">expand_less</span>
                    </button>
                    <div className="p-6 grid grid-cols-2 gap-x-8 gap-y-6">
                      <div>
                        <label className="text-[11px] font-bold text-on-surface-variant uppercase mb-2 block">
                          Tên gói
                        </label>
                        <div className="bg-surface/50 p-3 rounded-lg text-sm">{f.packageName}</div>
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-on-surface-variant uppercase mb-2 block">
                          Giá
                        </label>
                        <div className="bg-surface/50 p-3 rounded-lg text-sm">{f.price}</div>
                      </div>
                      <div className="col-span-2">
                        <label className="text-[11px] font-bold text-on-surface-variant uppercase mb-2 block">
                          Mô tả
                        </label>
                        <div className="bg-surface/50 p-3 rounded-lg text-sm leading-relaxed">
                          {f.desc}
                        </div>
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-on-surface-variant uppercase mb-2 block">
                          Tần suất
                        </label>
                        <div className="bg-surface/50 p-3 rounded-lg text-sm">{f.frequency}</div>
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-on-surface-variant uppercase mb-2 block">
                          Phút gọi
                        </label>
                        <div className="bg-surface/50 p-3 rounded-lg text-sm">{f.minutesCall}</div>
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-on-surface-variant uppercase mb-2 block">
                          Appt Type
                        </label>
                        <div className="bg-surface/50 p-3 rounded-lg text-sm">{f.apptType}</div>
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-on-surface-variant uppercase mb-2 block">
                          Devices Required
                        </label>
                        <div className="bg-surface/50 p-3 rounded-lg text-sm">{f.devices}</div>
                      </div>
                      <div />
                    </div>
                  </div>
                );
              }

              return (
                <button
                  type="button"
                  key={tier.id}
                  className="bg-surface-container-lowest thin-border rounded-xl p-4 flex justify-between items-center opacity-70"
                  onClick={() => setExpandedTierId(tier.id)}
                >
                  <span className="font-medium">{tier.title}</span>
                  <span className="material-symbols-outlined">expand_more</span>
                </button>
              );
            })}
          </section>

          {/* EXTRA PRICING CARD */}
          <section className="bg-surface-container-lowest thin-border rounded-xl p-6">
            <h3 className="text-sm font-semibold mb-6">Extra Fees Configuration</h3>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="text-[11px] font-bold text-on-surface-variant uppercase mb-2 block">
                  Dịch vụ tại gia
                </label>
                <div className="bg-surface/50 p-3 rounded-lg text-sm font-medium">+150.000đ / lần</div>
              </div>
              <div>
                <label className="text-[11px] font-bold text-on-surface-variant uppercase mb-2 block">
                  Đọc kết quả nhanh
                </label>
                <div className="bg-surface/50 p-3 rounded-lg text-sm font-medium">+50.000đ</div>
              </div>
              <div>
                <label className="text-[11px] font-bold text-on-surface-variant uppercase mb-2 block">
                  Hồ sơ giấy
                </label>
                <div className="bg-surface/50 p-3 rounded-lg text-sm font-medium">+30.000đ</div>
              </div>
              <div>
                <label className="text-[11px] font-bold text-on-surface-variant uppercase mb-2 block">
                  Tư vấn khẩn cấp
                </label>
                <div className="bg-surface/50 p-3 rounded-lg text-sm font-medium">+200.000đ / lần</div>
              </div>
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN (35%) */}
        <div className="col-span-4 flex flex-col gap-6">
          {/* VERSION DIFF BANNER */}
          <section className="bg-[#FFF8E1] thin-border border-[#FFD54F]/50 rounded-xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <span className="material-symbols-outlined text-[#F57C00] font-bold">history_edu</span>
              <h3 className="text-sm font-semibold text-[#5D4037]">Resubmission — 2 fields changed</h3>
            </div>
            <ul className="space-y-2">
              <li className="text-xs text-[#795548] flex items-start gap-2">
                <span className="mt-1 w-1 h-1 rounded-full bg-[#8D6E63]" />
                <div>
                  <span className="font-medium">Giá gói 1 tháng:</span>{' '}
                  <span className="line-through opacity-60">500.000đ</span> → 720.000đ
                </div>
              </li>
              <li className="text-xs text-[#795548] flex items-start gap-2">
                <span className="mt-1 w-1 h-1 rounded-full bg-[#8D6E63]" />
                <div>
                  <span className="font-medium">Thiết bị:</span>{' '}
                  <span className="line-through opacity-60">Fora 6</span> → Corsano, Fora 6
                </div>
              </li>
            </ul>
          </section>

          {/* REVIEW HISTORY CARD */}
          <section className="bg-surface-container-lowest thin-border rounded-xl p-6">
            <h3 className="text-sm font-semibold mb-6">Review history</h3>
            <div className="relative space-y-6 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[1px] before:bg-outline-variant/30">
              <div className="relative pl-8">
                <div className="absolute left-0 top-1 w-[24px] h-[24px] bg-primary rounded-full flex items-center justify-center">
                  <span className="material-symbols-outlined text-[14px] text-white">upload</span>
                </div>
                <p className="text-sm font-medium">Resubmitted</p>
                <p className="text-[11px] text-on-surface-variant">16 Mar 2026, 14:20</p>
              </div>
              <div className="relative pl-8">
                <div className="absolute left-0 top-1 w-[24px] h-[24px] bg-error rounded-full flex items-center justify-center">
                  <span className="material-symbols-outlined text-[14px] text-white">close</span>
                </div>
                <p className="text-sm font-medium text-error">Rejected</p>
                <p className="text-[11px] text-on-surface-variant">14 Mar 2026, 09:15</p>
                <div className="mt-2 bg-surface p-3 rounded text-xs text-on-surface-variant italic">
                  "Missing device configuration for 1-month and 3-month tiers."
                </div>
              </div>
              <div className="relative pl-8">
                <div className="absolute left-0 top-1 w-[24px] h-[24px] bg-outline-variant rounded-full flex items-center justify-center">
                  <span className="material-symbols-outlined text-[14px] text-white">file_present</span>
                </div>
                <p className="text-sm font-medium">Submitted</p>
                <p className="text-[11px] text-on-surface-variant">12 Mar 2026, 11:45</p>
              </div>
            </div>
          </section>

          {/* ADMIN NOTES CARD */}
          <section className="bg-surface-container-lowest thin-border rounded-xl p-6">
            <label className="text-[11px] font-bold text-on-surface-variant uppercase mb-3 block">Internal notes</label>
            <textarea
              className="w-full h-32 bg-surface thin-border rounded-lg p-3 text-sm focus:ring-1 focus:ring-primary focus:border-primary outline-none resize-none transition-all"
              placeholder="Add review feedback for the doctor..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
            <div className="flex items-center justify-between mt-3">
              <button
                type="button"
                onClick={saveNotes}
                className="bg-surface-container-highest text-secondary text-[13px] font-medium px-4 py-2 rounded-[6px] transition-all hover:bg-surface-container-high active:scale-95"
              >
                Lưu ghi chú
              </button>
              <span className="text-[11px] text-on-surface-variant/70">
                {notesSavedAt ? `Đã lưu ${new Date(notesSavedAt).toLocaleDateString('vi-VN')}` : ''}
              </span>
            </div>
          </section>

          {/* BOTTOM ACTIONS */}
          <section className="flex flex-col gap-3 mt-4">
            <button
              type="button"
              disabled={!canApprove}
              onClick={approve}
              className="w-full bg-primary text-on-primary font-medium py-3 rounded-lg text-sm hover:opacity-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? 'Approving...' : 'Approve package'}
            </button>
            <button
              type="button"
              disabled={!canReject}
              onClick={reject}
              className="w-full border-[0.5px] border-tertiary text-tertiary font-medium py-3 rounded-lg text-sm hover:bg-error-container transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? 'Rejecting...' : 'Reject with reason'}
            </button>
            <p className="text-[11px] text-on-surface-variant text-center px-4">
              Approval will notify Dr. Lê Mạnh Tường and make the package public for patients.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}


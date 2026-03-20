import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { Role } from '../types/role';
import { useCallback } from 'react';

type FixedPackageId = '1m' | '3d' | '7d' | '14d' | '3m' | '6m';

type ActivePackageForm = {
  name: string;
  shortDesc: string;
  packagePriceVnd: number;
  frequencyPerDay: number;
  minutesCall: number;
  onlineAppointments: number;
  offlineAppointments: number;
  devices: string[];
  conditions: string[];
};

function clampNumber(n: number) {
  if (Number.isNaN(n)) return 0;
  return n;
}

function NumberInput(props: {
  label: string;
  value: number;
  onChange: (next: number) => void;
  suffix: string;
  suffixRightPadding?: number;
  placeholder?: string;
  prClass?: string;
  disabled?: boolean;
}) {
  const {
    label,
    value,
    onChange,
    suffix,
    prClass = 'pr-8',
    placeholder,
    disabled,
  } = props;

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[12px] text-on-surface-variant uppercase tracking-wider font-semibold">
        {label}
      </label>
      <div className="relative">
        <input
          className={`input-height w-full bg-surface-container-low border-none rounded-[6px] pl-3 ${prClass} focus:ring-1 focus:ring-primary text-[14px]`}
          type="number"
          value={value}
          placeholder={placeholder}
          disabled={disabled}
          onChange={(e) => onChange(clampNumber(Number(e.target.value)))}
        />
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[13px] text-on-surface-variant">
          {suffix}
        </span>
      </div>
    </div>
  );
}

function TextInput(props: {
  label: string;
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  disabled?: boolean;
}) {
  const { label, value, onChange, placeholder, disabled } = props;
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[12px] text-on-surface-variant uppercase tracking-wider font-semibold">
        {label}
      </label>
      <input
        className="input-height w-full bg-surface-container-low border-none rounded-[6px] px-3 focus:ring-1 focus:ring-primary text-[14px]"
        type="text"
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

function PackageCard(props: {
  durationLabel: string;
  expanded: boolean;
  summary?: string;
  onToggle?: () => void;
  children?: ReactNode;
}) {
  const { durationLabel, summary, expanded, onToggle, children } = props;

  const wrapperClassName = expanded
    ? 'bg-surface-container-lowest rounded-[12px] active-border overflow-hidden'
    : 'bg-surface-container-lowest/50 rounded-[12px] border-[0.5px] border-outline-variant/30 opacity-50';

  return (
    <div className={wrapperClassName}>
      <div
        className="h-[52px] flex items-center px-4 justify-between cursor-pointer"
        onClick={() => onToggle?.()}
        role="button"
        aria-expanded={expanded}
      >
        <div className="flex items-center gap-3">
          {expanded ? (
            <div className="w-10 h-5 bg-primary rounded-full relative">
              <div className="absolute right-1 top-1 bg-white w-3 h-3 rounded-full" />
            </div>
          ) : (
            <div className="w-10 h-5 bg-outline-variant/30 rounded-full relative">
              <div className="absolute left-1 top-1 bg-white w-3 h-3 rounded-full" />
            </div>
          )}
          <span className="text-[14px] font-medium">{durationLabel}</span>
        </div>
        <div className="flex items-center gap-4">
          {expanded && summary ? (
            <span className="text-[13px] text-on-surface-variant">{summary}</span>
          ) : null}
          <span className="material-symbols-outlined text-on-surface-variant">
            {expanded ? 'expand_less' : 'expand_more'}
          </span>
        </div>
      </div>
      {expanded ? (
        <div className="p-4 border-t-[0.5px] border-outline-variant/30 space-y-4">{children}</div>
      ) : null}
    </div>
  );
}

export default function PackageConfigPage(props: { role: Role }) {
  const { role } = props;
  // Keep separate demo state per role to avoid "locked" screens.
  const STORAGE_KEY =
    role === 'Doctor'
      ? 'clinicalArchitect.doctor.packageConfig.v1'
      : 'clinicalArchitect.patient.packageConfig.v1';
  const PATIENT_REQUEST_KEY = 'clinicalArchitect.patient.packageRequest.v1';

  const packageIds: FixedPackageId[] = ['1m', '3d', '7d', '14d', '3m', '6m'];
  const durationLabels: Record<FixedPackageId, string> = {
    '1m': '1 tháng',
    '3d': '3 ngày',
    '7d': '7 ngày',
    '14d': '14 ngày',
    '3m': '3 tháng',
    '6m': '6 tháng',
  };

  const deviceOptions = useMemo(() => ['Corsano', 'Kardia 6L', 'Fora 6', 'Diamond Cuff'], []);
  const conditionOptions = useMemo(
    () => ['Tim mạch', 'Huyết áp', 'Tiểu đường', 'Thận mạn', 'Giảm cân', 'Thai kỳ'],
    [],
  );

  const defaultPackages = useMemo<Record<FixedPackageId, ActivePackageForm>>(
    () => ({
      '1m': {
        name: 'Gói Chăm sóc Toàn diện 30 ngày',
        shortDesc:
          'Gói theo dõi sức khỏe chuyên sâu cho bệnh nhân tim mạch và tiểu đường trong 1 tháng.',
        packagePriceVnd: 1_000_000,
        frequencyPerDay: 3,
        minutesCall: 60,
        onlineAppointments: 8,
        offlineAppointments: 4,
        devices: ['Corsano', 'Fora 6'],
        conditions: ['Huyết áp', 'Tiểu đường'],
      },
      '3d': {
        name: 'Gói 3 ngày',
        shortDesc: '',
        packagePriceVnd: 150_000,
        frequencyPerDay: 3,
        minutesCall: 20,
        onlineAppointments: 3,
        offlineAppointments: 1,
        devices: ['Corsano', 'Fora 6'],
        conditions: ['Huyết áp', 'Tiểu đường'],
      },
      '7d': {
        name: 'Gói 7 ngày',
        shortDesc: '',
        packagePriceVnd: 350_000,
        frequencyPerDay: 3,
        minutesCall: 30,
        onlineAppointments: 4,
        offlineAppointments: 2,
        devices: ['Corsano', 'Fora 6'],
        conditions: ['Huyết áp', 'Tiểu đường'],
      },
      '14d': {
        name: 'Gói 14 ngày',
        shortDesc: '',
        packagePriceVnd: 650_000,
        frequencyPerDay: 3,
        minutesCall: 45,
        onlineAppointments: 6,
        offlineAppointments: 3,
        devices: ['Corsano', 'Fora 6'],
        conditions: ['Huyết áp', 'Tiểu đường'],
      },
      '3m': {
        name: 'Gói 3 tháng',
        shortDesc: '',
        packagePriceVnd: 2_700_000,
        frequencyPerDay: 3,
        minutesCall: 150,
        onlineAppointments: 20,
        offlineAppointments: 8,
        devices: ['Corsano', 'Fora 6'],
        conditions: ['Huyết áp', 'Tiểu đường'],
      },
      '6m': {
        name: 'Gói 6 tháng',
        shortDesc: '',
        packagePriceVnd: 4_800_000,
        frequencyPerDay: 3,
        minutesCall: 280,
        onlineAppointments: 35,
        offlineAppointments: 14,
        devices: ['Corsano', 'Fora 6'],
        conditions: ['Huyết áp', 'Tiểu đường'],
      },
    }),
    [],
  );

  const [expandedPackageId, setExpandedPackageId] = useState<FixedPackageId | null>('1m');
  const [packages, setPackages] = useState<Record<FixedPackageId, ActivePackageForm>>(
    defaultPackages,
  );

  const [extra, setExtra] = useState({
    pricePerDay: 50_000,
    pricePerMinuteCall: 10_000,
    priceOnlineAppt: 150_000,
    priceOfflineAppt: 300_000,
  });

  const [dirty, setDirty] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [patientRequestedAt, setPatientRequestedAt] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const isPatient = role === 'Patient';
  const locked = isPatient ? true : submitted || isSubmitting;

  const formatVnd = (n: number) => n.toLocaleString('vi-VN');

  const formatSummary = (form: ActivePackageForm) =>
    `${formatVnd(form.packagePriceVnd)}đ · ${form.minutesCall} phút gọi · ${form.onlineAppointments} online · ${form.offlineAppointments} offline`;

  const pushToast = (msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2200);
  };

  const toggleInArray = <T,>(arr: T[], value: T) => {
    if (arr.includes(value)) return arr.filter((x) => x !== value);
    return [...arr, value];
  };

  const markDirty = () => {
    if (locked) return;
    setDirty(true);
  };

  useEffect(() => {
    if (!isPatient) return;
    try {
      const raw = window.localStorage.getItem(PATIENT_REQUEST_KEY);
      if (!raw) return;
      const n = Number(raw);
      if (!Number.isNaN(n)) setPatientRequestedAt(n);
    } catch {
      // ignore
    }
  }, [isPatient]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as {
        packages?: Record<FixedPackageId, ActivePackageForm>;
        extra?: typeof extra;
        submitted?: boolean;
      };

      if (parsed?.packages) setPackages(parsed.packages);
      if (parsed?.extra) setExtra(parsed.extra);
      if (typeof parsed?.submitted === 'boolean') setSubmitted(parsed.submitted);
      setDirty(false);
    } catch {
      // ignore corrupt localStorage
    }
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const saveDraft = () => {
    if (locked || !dirty) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          packages,
          extra,
          submitted: false,
          savedAt: Date.now(),
        }),
      );
      setSubmitted(false);
      setDirty(false);
      pushToast('Đã lưu nháp');
    } catch {
      pushToast('Không thể lưu nháp');
    }
  };

  const sendApproval = async () => {
    if (locked || submitted) return;

    if (dirty) {
      const ok = window.confirm('Bạn chưa lưu nháp. Gửi duyệt ngay bây giờ?');
      if (!ok) return;
    }

    setIsSubmitting(true);
    await new Promise((r) => window.setTimeout(r, 800));
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          packages,
          extra,
          submitted: true,
          savedAt: Date.now(),
        }),
      );
      setSubmitted(true);
      setDirty(false);
      pushToast('Đã gửi duyệt');
    } finally {
      setIsSubmitting(false);
    }
  };

  const expandedForm = expandedPackageId ? packages[expandedPackageId] : null;
  const exampleTotal = useMemo(() => {
    const base = packages['1m'].packagePriceVnd;
    return (
      base +
      10 * extra.pricePerMinuteCall +
      1 * extra.priceOnlineAppt
    );
  }, [extra.priceOnlineAppt, extra.pricePerMinuteCall, packages]);

  const statusText = submitted ? 'Đã gửi duyệt' : dirty ? 'Chưa lưu thay đổi' : 'Đã lưu nháp';
  const saveDisabled = locked || !dirty;
  const submitDisabled = locked || submitted;

  const patientRequested = patientRequestedAt !== null;

  const sendPatientRequest = useCallback(() => {
    if (!isPatient) return;
    if (patientRequested) return;
    try {
      window.localStorage.setItem(PATIENT_REQUEST_KEY, String(Date.now()));
      setPatientRequestedAt(Date.now());
      setDirty(false);
      setSubmitted(false);
      pushToast('Đã gửi yêu cầu');
    } catch {
      pushToast('Không thể gửi yêu cầu');
    }
  }, [isPatient, patientRequested]);

  const cancelPatientRequest = useCallback(() => {
    if (!isPatient) return;
    try {
      window.localStorage.removeItem(PATIENT_REQUEST_KEY);
      setPatientRequestedAt(null);
      pushToast('Đã hủy yêu cầu');
    } catch {
      pushToast('Không thể hủy yêu cầu');
    }
  }, [isPatient]);

  const stickyLeftText = isPatient
    ? patientRequested
      ? 'Đã gửi yêu cầu'
      : 'Chỉ xem. Bạn có thể gửi yêu cầu'
    : statusText;

  return (
    <div className="bg-surface text-on-surface min-h-screen pb-24">
      {toast ? (
        <div
          className="fixed bottom-[88px] left-1/2 -translate-x-1/2 z-50 bg-surface-container-highest text-secondary text-[14px] font-medium px-4 py-2 rounded-[8px] border-[0.5px] border-outline-variant/20"
          aria-live="polite"
        >
          {toast}
        </div>
      ) : null}

      <main className="max-w-[760px] mx-auto pt-8 px-4 sm:px-0">
        <header className="mb-4">
          <h2 className="text-[15px] font-medium text-on-surface">Gói cố định</h2>
          <p className="text-[12px] text-on-surface-variant">
            Mỗi kỳ hạn là một gói độc lập. Bật và mở rộng để cấu hình chi tiết.
          </p>
        </header>

        <div className="space-y-[10px] mb-12">
          {packageIds.map((id) => {
            const isExpanded = expandedPackageId === id;
            const form = packages[id];
            return (
              <PackageCard
                key={id}
                durationLabel={durationLabels[id]}
                expanded={isExpanded}
                summary={isExpanded ? formatSummary(form) : undefined}
                onToggle={() => {
                  if (locked) return;
                  setExpandedPackageId((cur) => (cur === id ? null : id));
                }}
              >
                {isExpanded ? (
                  <div className="grid grid-cols-1 gap-4">
                    <TextInput
                      label="Tên gói"
                      value={form.name}
                      disabled={locked}
                      onChange={(next) => {
                        setPackages((p) => ({ ...p, [id]: { ...p[id], name: next } }));
                        markDirty();
                      }}
                    />

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[12px] text-on-surface-variant uppercase tracking-wider font-semibold">
                        Mô tả ngắn
                      </label>
                      <textarea
                        className="w-full bg-surface-container-low border-none rounded-[6px] px-3 py-2 focus:ring-1 focus:ring-primary text-[14px] resize-none"
                        rows={2}
                        value={form.shortDesc}
                        disabled={locked}
                        onChange={(e) => {
                          setPackages((p) => ({
                            ...p,
                            [id]: { ...p[id], shortDesc: e.target.value },
                          }));
                          markDirty();
                        }}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <NumberInput
                        label="Giá gói (VND)"
                        value={form.packagePriceVnd}
                        suffix="đ"
                        disabled={locked}
                        onChange={(next) => {
                          setPackages((p) => ({ ...p, [id]: { ...p[id], packagePriceVnd: next } }));
                          markDirty();
                        }}
                      />
                      <NumberInput
                        label="Tần suất theo dõi"
                        value={form.frequencyPerDay}
                        suffix="lần/ngày"
                        prClass="pr-16"
                        disabled={locked}
                        onChange={(next) => {
                          setPackages((p) => ({
                            ...p,
                            [id]: { ...p[id], frequencyPerDay: next },
                          }));
                          markDirty();
                        }}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <NumberInput
                        label="Phút gọi"
                        value={form.minutesCall}
                        suffix="phút"
                        prClass="pr-12"
                        disabled={locked}
                        onChange={(next) => {
                          setPackages((p) => ({ ...p, [id]: { ...p[id], minutesCall: next } }));
                          markDirty();
                        }}
                      />
                      <NumberInput
                        label="Online appointment"
                        value={form.onlineAppointments}
                        suffix="lần"
                        prClass="pr-12"
                        disabled={locked}
                        onChange={(next) => {
                          setPackages((p) => ({
                            ...p,
                            [id]: { ...p[id], onlineAppointments: next },
                          }));
                          markDirty();
                        }}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <NumberInput
                        label="Offline appointment"
                        value={form.offlineAppointments}
                        suffix="lần"
                        prClass="pr-12"
                        disabled={locked}
                        onChange={(next) => {
                          setPackages((p) => ({
                            ...p,
                            [id]: { ...p[id], offlineAppointments: next },
                          }));
                          markDirty();
                        }}
                      />
                      <div />
                    </div>

                    <div className="pt-2">
                      <label className="text-[12px] text-on-surface-variant uppercase tracking-wider font-semibold block mb-2">
                        Thiết bị đi kèm
                      </label>
                      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                        {deviceOptions.map((device) => {
                          const selected = form.devices.includes(device);
                          return (
                            <button
                              key={device}
                              type="button"
                              disabled={locked}
                              onClick={() => {
                                if (locked) return;
                                setPackages((p) => ({
                                  ...p,
                                  [id]: {
                                    ...p[id],
                                    devices: toggleInArray(p[id].devices, device),
                                  },
                                }));
                                markDirty();
                              }}
                              className={`px-3 py-1.5 text-[13px] rounded-full whitespace-nowrap cursor-pointer ${
                                selected
                                  ? 'bg-primary text-white'
                                  : 'bg-surface-container-high text-on-surface'
                              }`}
                            >
                              {device}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="pt-2">
                      <label className="text-[12px] text-on-surface-variant uppercase tracking-wider font-semibold block mb-2">
                        Điều kiện bệnh áp dụng
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {conditionOptions.map((label) => {
                          const selected = form.conditions.includes(label);
                          return (
                            <button
                              key={label}
                              type="button"
                              disabled={locked}
                              onClick={() => {
                                if (locked) return;
                                setPackages((p) => ({
                                  ...p,
                                  [id]: {
                                    ...p[id],
                                    conditions: toggleInArray(p[id].conditions, label),
                                  },
                                }));
                                markDirty();
                              }}
                              className={`px-3 py-1 text-[13px] rounded-full ${
                                selected
                                  ? 'bg-primary text-white'
                                  : 'bg-surface-container-high text-on-surface border-[0.5px] border-outline-variant/50'
                              }`}
                            >
                              {label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ) : null}
              </PackageCard>
            );
          })}
        </div>

        <section className="mt-12 mb-20">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-[15px] font-medium text-on-surface">Extra / Custom</h2>
              <p className="text-[12px] text-on-surface-variant">
                Giá tính thêm khi bệnh nhân tự cấu hình ngoài gói
              </p>
            </div>
            <div className="w-10 h-5 bg-primary rounded-full relative">
              <div className="absolute right-1 top-1 bg-white w-3 h-3 rounded-full" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-[12px] text-on-surface-variant uppercase tracking-wider font-semibold">
                Giá/ngày
              </label>
              <div className="relative">
                <input
                  className="input-height w-full bg-surface-container-low border-none rounded-[6px] pl-3 pr-16 focus:ring-1 focus:ring-primary text-[14px]"
                  type="number"
                  value={extra.pricePerDay}
                  disabled={locked}
                  onChange={(e) => {
                    setExtra((p) => ({ ...p, pricePerDay: clampNumber(Number(e.target.value)) }));
                    markDirty();
                  }}
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[13px] text-on-surface-variant">
                  đ/ngày
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[12px] text-on-surface-variant uppercase tracking-wider font-semibold">
                Giá/phút gọi
              </label>
              <div className="relative">
                <input
                  className="input-height w-full bg-surface-container-low border-none rounded-[6px] pl-3 pr-16 focus:ring-1 focus:ring-primary text-[14px]"
                  type="number"
                  value={extra.pricePerMinuteCall}
                  disabled={locked}
                  onChange={(e) => {
                    setExtra((p) => ({
                      ...p,
                      pricePerMinuteCall: clampNumber(Number(e.target.value)),
                    }));
                    markDirty();
                  }}
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[13px] text-on-surface-variant">
                  đ/phút
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[12px] text-on-surface-variant uppercase tracking-wider font-semibold">
                Giá/Online appt
              </label>
              <div className="relative">
                <input
                  className="input-height w-full bg-surface-container-low border-none rounded-[6px] pl-3 pr-16 focus:ring-1 focus:ring-primary text-[14px]"
                  type="number"
                  value={extra.priceOnlineAppt}
                  disabled={locked}
                  onChange={(e) => {
                    setExtra((p) => ({ ...p, priceOnlineAppt: clampNumber(Number(e.target.value)) }));
                    markDirty();
                  }}
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[13px] text-on-surface-variant">
                  đ/lần
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[12px] text-on-surface-variant uppercase tracking-wider font-semibold">
                Giá/Offline appt
              </label>
              <div className="relative">
                <input
                  className="input-height w-full bg-surface-container-low border-none rounded-[6px] pl-3 pr-16 focus:ring-1 focus:ring-primary text-[14px]"
                  type="number"
                  value={extra.priceOfflineAppt}
                  disabled={locked}
                  onChange={(e) => {
                    setExtra((p) => ({
                      ...p,
                      priceOfflineAppt: clampNumber(Number(e.target.value)),
                    }));
                    markDirty();
                  }}
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[13px] text-on-surface-variant">
                  đ/lần
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 p-4 bg-surface-container-low/50 rounded-[8px] border-[0.5px] border-outline-variant/20">
            <p className="text-[13px] text-on-surface-variant">
              Ví dụ: bệnh nhân mua gói 1 tháng + thêm 10 phút gọi + 1 online appt →
              <span className="font-bold text-primary ml-1">
                {formatVnd(exampleTotal)}đ
              </span>
            </p>
          </div>
        </section>
      </main>

      <nav className="fixed bottom-0 left-0 w-full h-[72px] bg-white border-t-[0.5px] border-outline-variant/30 z-50">
        <div className="max-w-[760px] mx-auto h-full flex items-center justify-between px-6">
          <div className="text-[12px] text-on-surface-variant">{stickyLeftText}</div>
          <div className="flex items-center gap-3">
            {isPatient ? (
              <>
                <button
                  type="button"
                  disabled={!patientRequested}
                  className={`bg-surface-container-highest text-secondary text-[14px] font-medium px-6 py-2 rounded-[6px] transition-all hover:bg-surface-container-high active:scale-95 ${
                    !patientRequested ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                  onClick={cancelPatientRequest}
                >
                  Hủy yêu cầu
                </button>
                <button
                  type="button"
                  disabled={patientRequested}
                  className={`bg-primary text-white text-[14px] font-medium px-8 py-2 rounded-[6px] transition-all hover:brightness-110 active:scale-95 ${
                    patientRequested ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                  onClick={sendPatientRequest}
                >
                  Gửi yêu cầu
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  disabled={saveDisabled}
                  className={`bg-surface-container-highest text-secondary text-[14px] font-medium px-6 py-2 rounded-[6px] transition-all hover:bg-surface-container-high active:scale-95 ${
                    saveDisabled ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                  onClick={saveDraft}
                >
                  Lưu nháp
                </button>

                <button
                  type="button"
                  disabled={submitDisabled}
                  className={`bg-primary text-white text-[14px] font-medium px-8 py-2 rounded-[6px] transition-all hover:brightness-110 active:scale-95 ${
                    submitDisabled ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                  onClick={sendApproval}
                >
                  {isSubmitting ? 'Đang gửi...' : 'Gửi duyệt'}
                </button>
              </>
            )}
          </div>
        </div>
      </nav>
    </div>
  );
}


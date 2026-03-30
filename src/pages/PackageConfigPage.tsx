import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { Role } from '../types/role';
import { useCallback } from 'react';
import {
  PLATFORM_PACKAGE_CATALOG,
  YSALUS_DEVICE_OPTIONS,
  conditionsFromTemplate,
  getPlatformPackageById,
} from '../data/platformPackageCatalog';

type ActivePackageForm = {
  name: string;
  /** Thời lượng gói (bác sĩ chỉnh): ví dụ 7 ngày, 1 tháng */
  durationLabel: string;
  shortDesc: string;
  packagePriceVnd: number;
  messagesIncluded: number;
  frequencyPerDay: number;
  minutesCall: number;
  onlineAppointments: number;
  offlineAppointments: number;
  devices: string[];
  conditions: string[];
};

/** Bỏ tiền tố dạng "1. " / "2. " ở đầu tên gói */
function stripLeadingOrderPrefix(name: string): string {
  return name.replace(/^\d+\.\s*/, '').trim();
}

function seedFormFromTemplate(t: PlatformPackageTemplate): ActivePackageForm {
  return {
    name: stripLeadingOrderPrefix(t.name),
    durationLabel: t.durationLabel,
    shortDesc: `${t.category} · ${t.durationLabel}`,
    packagePriceVnd: t.referencePriceVnd,
    messagesIncluded: t.messagesIncluded,
    frequencyPerDay: t.monitoringPerDayIncluded,
    minutesCall: t.callMinutesIncluded,
    onlineAppointments: t.onlineSlotsIncluded,
    offlineAppointments: t.offlineSlotsIncluded,
    devices: [...t.devicesIncluded],
    conditions: conditionsFromTemplate(t),
  };
}

type DoctorPackageSlot = { active: boolean; form: ActivePackageForm };

function buildDefaultSlots(): Record<string, DoctorPackageSlot> {
  return Object.fromEntries(
    PLATFORM_PACKAGE_CATALOG.map((t) => [
      t.id,
      { active: true, form: seedFormFromTemplate(t) } satisfies DoctorPackageSlot,
    ]),
  );
}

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

function DoctorPackageRow(props: {
  active: boolean;
  onActiveChange: (next: boolean) => void;
  expanded: boolean;
  onExpandToggle: () => void;
  locked: boolean;
  categoryLabel: string;
  title: string;
  subtitle: string;
  children?: ReactNode;
}) {
  const { active, onActiveChange, expanded, onExpandToggle, locked, categoryLabel, title, subtitle, children } = props;

  const shell = [
    'rounded-[12px] border-[0.5px] overflow-hidden transition-opacity',
    active ? 'bg-surface-container-lowest border-outline-variant/40' : 'bg-surface-container-lowest/70 border-outline-variant/25 opacity-75',
    expanded ? 'active-border' : '',
  ].join(' ');

  return (
    <div className={shell}>
      <div className="min-h-[52px] flex items-center gap-3 px-3 sm:px-4 py-2">
        <div className="flex items-center shrink-0">
          <button
            type="button"
            role="switch"
            aria-checked={active}
            aria-label={active ? 'Đang mở bán — tắt' : 'Đang tắt — mở bán'}
            disabled={locked}
            onClick={() => {
              if (locked) return;
              onActiveChange(!active);
            }}
            className={[
              'flex h-8 w-[52px] shrink-0 items-center rounded-full px-1 transition-colors',
              'focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
              locked ? 'cursor-not-allowed opacity-40' : 'cursor-pointer',
              active ? 'bg-primary' : 'bg-outline-variant/40',
            ].join(' ')}
          >
            <span
              aria-hidden
              className={[
                'pointer-events-none block h-6 w-6 rounded-full bg-white shadow-md ring-0 transition-transform duration-200 ease-out will-change-transform',
                /* Khung 52px − padding 8px − nút 24px = 20px di chuyển (= translate-x-5) */
                active ? 'translate-x-5' : 'translate-x-0',
              ].join(' ')}
            />
          </button>
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[11px] text-on-surface-variant font-medium uppercase tracking-wide">{categoryLabel}</div>
          <div className="text-[14px] font-medium text-on-surface truncate">{title}</div>
          <div className="text-[12px] text-on-surface-variant truncate">{subtitle}</div>
        </div>
        <button
          type="button"
          disabled={locked}
          onClick={() => {
            if (locked) return;
            onExpandToggle();
          }}
          className="shrink-0 p-2 rounded-[8px] hover:bg-surface-container-high text-on-surface-variant disabled:opacity-40"
          aria-expanded={expanded}
          aria-label={expanded ? 'Thu gọn chi tiết' : 'Mở chi tiết gói'}
        >
          <span className="material-symbols-outlined text-[22px] leading-none">{expanded ? 'expand_less' : 'expand_more'}</span>
        </button>
      </div>
      {expanded ? (
        <div className="p-4 border-t-[0.5px] border-outline-variant/30 space-y-4">{children}</div>
      ) : null}
    </div>
  );
}

export default function PackageConfigPage(props: { role: Role }) {
  const { role } = props;
  const STORAGE_KEY =
    role === 'Doctor'
      ? 'clinicalArchitect.doctor.packageConfig.v3'
      : 'clinicalArchitect.patient.packageConfig.v3';
  const PATIENT_REQUEST_KEY = 'clinicalArchitect.patient.packageRequest.v1';

  const deviceOptions = useMemo(() => [...YSALUS_DEVICE_OPTIONS], []);
  const conditionOptions = useMemo(
    () => ['Tim mạch', 'Huyết áp', 'Tiểu đường', 'Thận mạn', 'Giảm cân', 'Thai kỳ', 'Nội tiết', 'Nội tổng quát'],
    [],
  );

  const defaultSlots = useMemo(() => buildDefaultSlots(), []);

  const [slots, setSlots] = useState<Record<string, DoctorPackageSlot>>(defaultSlots);
  /** Nhiều gói có thể mở chi tiết cùng lúc; chỉ nút mũi tên thay đổi trạng thái này */
  const [expandedById, setExpandedById] = useState<Record<string, boolean>>({});

  const [extra, setExtra] = useState({
    pricePerDay: 50_000,
    pricePerMinuteCall: 3_000,
    priceOnlineAppt: 300_000,
    priceOfflineAppt: 350_000,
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
    `${form.durationLabel} · ${formatVnd(form.packagePriceVnd)}đ · ${form.messagesIncluded} tin · ${form.minutesCall} phút gọi · ${form.onlineAppointments} online · ${form.offlineAppointments} offline`;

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
        version?: number;
        slots?: Record<string, DoctorPackageSlot>;
        packageStates?: Record<string, ActivePackageForm>;
        extra?: typeof extra;
        submitted?: boolean;
      };

      if (parsed?.version === 3 && parsed.slots) {
        setSlots(parsed.slots);
      } else if (parsed?.version === 2 && parsed.packageStates) {
        const next: Record<string, DoctorPackageSlot> = {};
        for (const id of Object.keys(parsed.packageStates)) {
          const f = parsed.packageStates[id] as ActivePackageForm & { durationLabel?: string };
          const tpl = getPlatformPackageById(id);
          const durationLabel = f.durationLabel ?? tpl?.durationLabel ?? '';
          next[id] = {
            active: true,
            form: {
              ...f,
              durationLabel,
              name: stripLeadingOrderPrefix(f.name ?? ''),
            },
          };
        }
        setSlots((cur) => ({ ...buildDefaultSlots(), ...next }));
      }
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
          version: 3,
          slots,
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
          version: 3,
          slots,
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

  const exampleTotal = useMemo(() => {
    const ref = slots['pkg-08']?.form.packagePriceVnd ?? 1_799_000;
    return ref + 10 * extra.pricePerMinuteCall + 1 * extra.priceOnlineAppt;
  }, [extra.priceOnlineAppt, extra.pricePerMinuteCall, slots]);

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
          <h2 className="text-[15px] font-medium text-on-surface">Gói theo dõi</h2>
          <p className="text-[12px] text-on-surface-variant">
            Bật/tắt công tắc để kích hoạt gói — có thể bật nhiều gói cùng lúc. Nhấn mũi tên để xem và chỉnh chi tiết từng
            gói.
          </p>
        </header>

        <div className="space-y-[10px] mb-12">
          {PLATFORM_PACKAGE_CATALOG.map((tpl) => {
            const id = tpl.id;
            const slot = slots[id];
            if (!slot) return null;
            const form = slot.form;
            const expanded = !!expandedById[id];
            return (
              <DoctorPackageRow
                key={id}
                active={slot.active}
                onActiveChange={(next) => {
                  setSlots((p) => ({ ...p, [id]: { ...p[id], active: next } }));
                  markDirty();
                }}
                expanded={expanded}
                onExpandToggle={() => setExpandedById((p) => ({ ...p, [id]: !p[id] }))}
                locked={locked}
                categoryLabel={tpl.category}
                title={stripLeadingOrderPrefix(form.name)}
                subtitle={formatSummary(form)}
              >
                <div className="grid grid-cols-1 gap-4">
                    <TextInput
                      label="Tên gói"
                      value={form.name}
                      disabled={locked}
                      onChange={(next) => {
                        setSlots((p) => ({
                          ...p,
                          [id]: { ...p[id], form: { ...p[id].form, name: stripLeadingOrderPrefix(next) } },
                        }));
                        markDirty();
                      }}
                    />

                    <TextInput
                      label="Thời lượng gói"
                      value={form.durationLabel}
                      disabled={locked}
                      placeholder="Ví dụ: 7 ngày, 14 ngày, 1 tháng"
                      onChange={(next) => {
                        setSlots((p) => ({
                          ...p,
                          [id]: { ...p[id], form: { ...p[id].form, durationLabel: next } },
                        }));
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
                          setSlots((p) => ({
                            ...p,
                            [id]: { ...p[id], form: { ...p[id].form, shortDesc: e.target.value } },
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
                          setSlots((p) => ({
                            ...p,
                            [id]: { ...p[id], form: { ...p[id].form, packagePriceVnd: next } },
                          }));
                          markDirty();
                        }}
                      />
                      <NumberInput
                        label="Tin nhắn (trong gói)"
                        value={form.messagesIncluded}
                        suffix="lần"
                        prClass="pr-12"
                        disabled={locked}
                        onChange={(next) => {
                          setSlots((p) => ({
                            ...p,
                            [id]: { ...p[id], form: { ...p[id].form, messagesIncluded: next } },
                          }));
                          markDirty();
                        }}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <NumberInput
                        label="Tần suất theo dõi chỉ số"
                        value={form.frequencyPerDay}
                        suffix="lần/ngày"
                        prClass="pr-16"
                        disabled={locked}
                        onChange={(next) => {
                          setSlots((p) => ({
                            ...p,
                            [id]: { ...p[id], form: { ...p[id].form, frequencyPerDay: next } },
                          }));
                          markDirty();
                        }}
                      />
                      <div />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <NumberInput
                        label="Phút gọi"
                        value={form.minutesCall}
                        suffix="phút"
                        prClass="pr-12"
                        disabled={locked}
                        onChange={(next) => {
                          setSlots((p) => ({
                            ...p,
                            [id]: { ...p[id], form: { ...p[id].form, minutesCall: next } },
                          }));
                          markDirty();
                        }}
                      />
                      <NumberInput
                        label="Khám online"
                        value={form.onlineAppointments}
                        suffix="buổi"
                        prClass="pr-12"
                        disabled={locked}
                        onChange={(next) => {
                          setSlots((p) => ({
                            ...p,
                            [id]: { ...p[id], form: { ...p[id].form, onlineAppointments: next } },
                          }));
                          markDirty();
                        }}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <NumberInput
                        label="Khám offline"
                        value={form.offlineAppointments}
                        suffix="buổi"
                        prClass="pr-12"
                        disabled={locked}
                        onChange={(next) => {
                          setSlots((p) => ({
                            ...p,
                            [id]: { ...p[id], form: { ...p[id].form, offlineAppointments: next } },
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
                                setSlots((p) => ({
                                  ...p,
                                  [id]: {
                                    ...p[id],
                                    form: {
                                      ...p[id].form,
                                      devices: toggleInArray(p[id].form.devices, device),
                                    },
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
                                setSlots((p) => ({
                                  ...p,
                                  [id]: {
                                    ...p[id],
                                    form: {
                                      ...p[id].form,
                                      conditions: toggleInArray(p[id].form.conditions, label),
                                    },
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
              </DoctorPackageRow>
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


import { useEffect, useMemo, useState } from 'react';
import type { Role } from '../../types/role';
import {
  PLATFORM_PACKAGE_CATALOG,
  addonUnitPricesFromTemplate,
  devicesSummaryLabel,
  formatVndText,
  getPlatformPackageById,
  type PlatformPackageTemplate,
} from '../../data/platformPackageCatalog';
import DiabetesScreeningSurvey from './DiabetesScreeningSurvey';
import {
  matchDoctorsToRecommendedPackages,
  PATIENT_SURVEY_RECOMMENDED_CATALOG_IDS_KEY,
} from './surveyRecommendationCatalog';

function readSurveyRecommendedCatalogIdsFromStorage(): string[] {
  try {
    const raw = sessionStorage.getItem(PATIENT_SURVEY_RECOMMENDED_CATALOG_IDS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

type PatientScreen =
  | 'dashboard'
  | 'browse'
  | 'survey'
  | 'config-fixed'
  | 'config-custom'
  | 'payment'
  | 'confirmation';

type Doctor = {
  id: string;
  initials: string;
  name: string;
  specialty: string;
  hospital: string;
  rating: number;
  priceFromText: string;
  conditions: string[];
  packages: FixedPackage[];
};

type FixedPackage = {
  id: string;
  catalogId: string;
  durationLabel: string;
  name: string;
  priceText: string;
  minutesCall: number;
  online: number;
  offline: number;
  messagesIncluded: number;
  responseTimeLabel: string;
  monitoringPerDay: number;
  featured?: boolean;
  devices: string[];
  kind: 'fixed';
};

function templateToFixedPackage(t: PlatformPackageTemplate, featured?: boolean): FixedPackage {
  return {
    id: t.id,
    catalogId: t.id,
    kind: 'fixed',
    durationLabel: t.durationLabel,
    name: t.name,
    priceText: formatVndText(t.referencePriceVnd),
    minutesCall: t.callMinutesIncluded,
    online: t.onlineSlotsIncluded,
    offline: t.offlineSlotsIncluded,
    messagesIncluded: t.messagesIncluded,
    responseTimeLabel: t.responseTimeLabel,
    monitoringPerDay: t.monitoringPerDayIncluded,
    devices: [...t.devicesIncluded],
    featured,
  };
}

function packagesByCatalogIds(ids: string[], featuredId?: string): FixedPackage[] {
  const set = new Set(ids);
  return PLATFORM_PACKAGE_CATALOG.filter((t) => set.has(t.id)).map((t) =>
    templateToFixedPackage(t, t.id === featuredId),
  );
}

type CustomUnitPrices = {
  day: number;
  minute: number;
  online: number;
  offline: number;
};

type SelectedFixed = {
  doctorId: string;
  packageId: string;
};

type AddOn = {
  id: 'days' | 'minutesCall' | 'onlineAppt' | 'offlineAppt';
  label: string;
  unitLabel: string;
  qty: number;
  unitPrice: number;
};

const ROLE: Role = 'Patient';

function getScreenFromQuery(): PatientScreen {
  const params = new URLSearchParams(window.location.search);
  const screen = params.get('screen');
  switch (screen) {
    case 'dashboard':
    case 'browse':
    case 'survey':
    case 'config-fixed':
    case 'config-custom':
    case 'payment':
    case 'confirmation':
      return screen;
    default:
      return 'dashboard';
  }
}

function setQueryScreen(screen: PatientScreen) {
  const url = new URL(window.location.href);
  url.searchParams.set('role', ROLE.toLowerCase());
  url.searchParams.set('screen', screen);
  url.searchParams.delete('view');
  url.searchParams.delete('id');
  window.history.pushState({}, '', url.toString());
  window.dispatchEvent(new Event('app:navigate'));
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function formatVnd(n: number) {
  return n.toLocaleString('vi-VN');
}

function parseVndFromText(priceText: string): number {
  // Demo helper: expects like "720.000đ" or "720k" not used. We'll parse digits + separators.
  const digits = priceText.replace(/[^\d]/g, '');
  const n = Number(digits);
  return Number.isFinite(n) ? n : 0;
}

function minPriceTextForPackages(pkgs: FixedPackage[]): string {
  const min = Math.min(...pkgs.map((p) => parseVndFromText(p.priceText)));
  return `từ ${formatVnd(min)}đ`;
}

function PrimaryButton(props: {
  children: string;
  onClick?: () => void;
  disabled?: boolean;
  full?: boolean;
}) {
  const { children, onClick, disabled, full } = props;
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={[
        'bg-[#1D9E75] text-white rounded-[8px]',
        'text-[13px] font-medium',
        'px-[18px] py-[9px]',
        'h-[44px]',
        'transition-colors',
        'hover:bg-[#0F6E56]',
        disabled ? 'opacity-40 cursor-not-allowed' : '',
        full ? 'w-full' : '',
      ].join(' ')}
    >
      {children}
    </button>
  );
}

function OutlinedTealButton(props: {
  children: string;
  onClick?: () => void;
  disabled?: boolean;
  full?: boolean;
}) {
  const { children, onClick, disabled, full } = props;
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={[
        'border-[0.5px] border-[#1D9E75] text-[#1D9E75] bg-white rounded-[8px]',
        'text-[13px] font-medium',
        'px-[18px] py-[9px]',
        'h-[44px]',
        'transition-colors',
        'hover:bg-[#E1F5EE]',
        disabled ? 'opacity-40 cursor-not-allowed' : '',
        full ? 'w-full' : '',
      ].join(' ')}
    >
      {children}
    </button>
  );
}

function OutlinedGrayButton(props: {
  children: string;
  onClick?: () => void;
  disabled?: boolean;
  full?: boolean;
}) {
  const { children, onClick, disabled, full } = props;
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={[
        'border-[0.5px] border-[#E5E5E3] text-[#5F5E5A] bg-white rounded-[8px]',
        'text-[13px] font-medium',
        'px-[18px] py-[9px]',
        'h-[44px]',
        'transition-colors',
        'hover:bg-[#F9F9F8]',
        disabled ? 'opacity-40 cursor-not-allowed' : '',
        full ? 'w-full' : '',
      ].join(' ')}
    >
      {children}
    </button>
  );
}

function FieldLabel(props: { children: React.ReactNode; mutedRight?: string }) {
  return (
    <label className="text-[13px] font-medium" style={{ display: 'flex', justifyContent: 'space-between' }}>
      <span>{props.children}</span>
      {props.mutedRight ? (
        <span className="text-[12px]" style={{ color: '#0F6E56' }}>
          {props.mutedRight}
        </span>
      ) : null}
    </label>
  );
}

function InputWithSuffix(props: {
  value: number;
  onChange: (v: number) => void;
  suffix: string;
  disabled?: boolean;
  height?: number; // 48 for large
}) {
  const { value, onChange, suffix, disabled, height } = props;
  const h = height ?? 48;
  return (
    <div className="relative">
      <input
        type="number"
        disabled={disabled}
        value={Number.isFinite(value) ? value : 0}
        onChange={(e) => onChange(Number(e.target.value))}
        className={[
          'w-full',
          'border-[0.5px] border-[#D1D1CF] rounded-[6px]',
          'bg-white',
          'text-[16px] font-medium',
          'px-[10px]',
        ].join(' ')}
        style={{ height: h }}
      />
      <span
        className="absolute right-[10px] top-1/2 -translate-y-1/2 text-[13px]"
        style={{ color: '#5F5E5A' }}
      >
        {suffix}
      </span>
    </div>
  );
}

function Stepper(props: {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  onChange: (v: number) => void;
}) {
  const { value, min = 0, max = 9999, step = 1, onChange } = props;
  return (
    <div style={{ display: 'flex', alignItems: 'center', border: '0.5px solid #E5E5E3', borderRadius: 6 }}>
      <button
        type="button"
        onClick={() => onChange(clamp(value - step, min, max))}
        disabled={value <= min}
        className="w-[32px] h-[32px] flex items-center justify-center text-[16px] opacity-100 disabled:opacity-40 cursor-pointer"
        style={{ border: 'none', background: 'transparent' }}
      >
        −
      </button>
      <div
        className="h-[32px] flex items-center justify-center text-[13px] font-medium"
        style={{ minWidth: 40, borderLeft: '0.5px solid #E5E5E3', borderRight: '0.5px solid #E5E5E3' }}
      >
        {value}
      </div>
      <button
        type="button"
        onClick={() => onChange(clamp(value + step, min, max))}
        disabled={value >= max}
        className="w-[32px] h-[32px] flex items-center justify-center text-[16px] opacity-100 disabled:opacity-40 cursor-pointer"
        style={{ border: 'none', background: 'transparent' }}
      >
        +
      </button>
    </div>
  );
}

function Chip(props: { active?: boolean; children: string; onClick?: () => void }) {
  const { active, children, onClick } = props;
  return (
    <button
      type="button"
      onClick={onClick}
      className="text-[13px] font-medium px-[14px] py-[6px] rounded-[20px] transition-colors"
      style={{
        border: '0.5px solid #E5E5E3',
        background: active ? '#E1F5EE' : '#ffffff',
        borderColor: active ? '#1D9E75' : '#E5E5E3',
        color: active ? '#085041' : '#5F5E5A',
        cursor: onClick ? 'pointer' : 'default',
      }}
    >
      {children}
    </button>
  );
}

function StatusBadge(props: { variant: 'pending' | 'success' | 'warning' | 'info'; children: string }) {
  const map = {
    pending: { bg: '#FAEEDA', color: '#633806' },
    success: { bg: '#E1F5EE', color: '#085041' },
    warning: { bg: '#FAEEDA', color: '#854F0B' },
    info: { bg: '#E1F5EE', color: '#0F6E56' },
  }[props.variant];
  return (
    <span
      className="text-[11px] font-medium rounded-[4px] px-[8px] py-[2px] inline-block"
      style={{ background: map.bg, color: map.color }}
    >
      {props.children}
    </span>
  );
}

export default function PatientFlowPage() {
  const [screen, setScreen] = useState<PatientScreen>(() => getScreenFromQuery());

  useEffect(() => {
    const handler = () => setScreen(getScreenFromQuery());
    window.addEventListener('app:navigate', handler);
    return () => window.removeEventListener('app:navigate', handler);
  }, []);

  const doctors: Doctor[] = useMemo(() => {
    const ltPkgs = packagesByCatalogIds(
      ['pkg-06', 'pkg-07', 'pkg-08', 'pkg-09', 'pkg-10', 'pkg-11', 'pkg-12', 'pkg-13', 'pkg-16', 'pkg-14'],
      'pkg-08',
    );
    const tvPkgs = packagesByCatalogIds(
      ['pkg-01', 'pkg-02', 'pkg-03', 'pkg-04', 'pkg-05', 'pkg-15', 'pkg-14'],
      'pkg-04',
    );
    const nkPkgs = packagesByCatalogIds(['pkg-06', 'pkg-07', 'pkg-08', 'pkg-02', 'pkg-03', 'pkg-14'], 'pkg-08');
    return [
      {
        id: 'lt',
        initials: 'LT',
        name: 'BS. Lê Mạnh Tường',
        specialty: 'Nội tổng quát',
        hospital: 'Bệnh viện Chợ Rẫy',
        rating: 4.8,
        priceFromText: minPriceTextForPackages(ltPkgs),
        conditions: ['Nội tổng quát', 'Tiểu đường', 'Thai kỳ'],
        packages: ltPkgs,
      },
      {
        id: 'tv',
        initials: 'TV',
        name: 'TS. BS. Trần Thị Vân Hạnh',
        specialty: 'Tim mạch',
        hospital: 'Clinic Harmony',
        rating: 4.7,
        priceFromText: minPriceTextForPackages(tvPkgs),
        conditions: ['Tim mạch', 'Huyết áp'],
        packages: tvPkgs,
      },
      {
        id: 'nk',
        initials: 'NK',
        name: 'BS. CKII Nguyễn Quang Khiên',
        specialty: 'Thận mạn',
        hospital: 'Kidney Care',
        rating: 4.9,
        priceFromText: minPriceTextForPackages(nkPkgs),
        conditions: ['Thận mạn', 'Huyết áp', 'Tiểu đường'],
        packages: nkPkgs,
      },
    ];
  }, []);

  const surveyDoctorsForSurvey = useMemo(
    () =>
      doctors.map((d) => ({
        id: d.id,
        name: d.name,
        specialty: d.specialty,
        hospital: d.hospital,
        initials: d.initials,
        packageCatalogIds: d.packages.map((p) => p.catalogId),
      })),
    [doctors],
  );

  const [surveyRecommendedCatalogIds, setSurveyRecommendedCatalogIds] = useState<string[]>([]);

  useEffect(() => {
    if (screen === 'browse') {
      setSurveyRecommendedCatalogIds(readSurveyRecommendedCatalogIdsFromStorage());
    }
  }, [screen]);

  const clearSurveyRecommendations = () => {
    try {
      sessionStorage.removeItem(PATIENT_SURVEY_RECOMMENDED_CATALOG_IDS_KEY);
    } catch {
      /* ignore */
    }
    setSurveyRecommendedCatalogIds([]);
  };

  const surveyDoctorMatchesForBrowse = useMemo(() => {
    if (surveyRecommendedCatalogIds.length === 0) return [];
    return matchDoctorsToRecommendedPackages(surveyDoctorsForSurvey, surveyRecommendedCatalogIds);
  }, [surveyDoctorsForSurvey, surveyRecommendedCatalogIds]);

  const surveyMatchedDoctorPackageRows = useMemo(() => {
    return surveyDoctorMatchesForBrowse
      .map((row) => {
        const doctor = doctors.find((d) => d.id === row.doctor.id);
        if (!doctor) return null;
        const pkgs = row.matchingCatalogIds
          .map((cid) => doctor.packages.find((p) => p.catalogId === cid))
          .filter((p): p is FixedPackage => !!p);
        if (pkgs.length === 0) return null;
        return { doctor, pkgs };
      })
      .filter((x): x is { doctor: Doctor; pkgs: FixedPackage[] } => x != null);
  }, [surveyDoctorMatchesForBrowse, doctors]);

  const [conditionFilter, setConditionFilter] = useState<string>('Tất cả');
  const [sortValue, setSortValue] = useState<string>('Phù hợp nhất ↓');

  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [selectedFixed, setSelectedFixed] = useState<SelectedFixed | null>(null);
  const [customConfig, setCustomConfig] = useState({
    days: 30,
    minutesCall: 30,
    onlineAppt: 2,
    offlineAppt: 1,
  });
  const [customUnitPrices, setCustomUnitPrices] = useState<CustomUnitPrices>({
    day: 35000,
    minute: 3000,
    online: 200000,
    offline: 220000,
  });

  const [addOns, setAddOns] = useState<AddOn[]>([
    { id: 'days', label: 'Thêm ngày', unitLabel: '+35.000đ/ngày', qty: 0, unitPrice: 35000 },
    { id: 'minutesCall', label: 'Thêm phút gọi', unitLabel: '+3.000đ/phút', qty: 10, unitPrice: 3000 },
    { id: 'onlineAppt', label: 'Thêm online appt.', unitLabel: '+200.000đ/lần', qty: 1, unitPrice: 200000 },
    { id: 'offlineAppt', label: 'Thêm offline appt', unitLabel: '+220.000đ/lần', qty: 0, unitPrice: 220000 },
  ]);

  const [paymentMethod, setPaymentMethod] = useState<'vnpay' | 'momo' | 'bank'>('vnpay');
  const [doctorNote, setDoctorNote] = useState('');

  const deposit = 2_000_000;

  const featuredDoctorCards = useMemo(() => doctors.slice(0, 3), [doctors]);

  const browseDoctors = useMemo(() => {
    let list =
      conditionFilter === 'Tất cả'
        ? doctors
        : doctors.filter((d) => d.specialty.includes(conditionFilter) || d.conditions.includes(conditionFilter));

    if (surveyRecommendedCatalogIds.length > 0 && sortValue === 'Phù hợp nhất ↓') {
      const rec = new Set(surveyRecommendedCatalogIds);
      const matchCount = (d: Doctor) => d.packages.filter((p) => rec.has(p.catalogId)).length;
      list = [...list].sort((a, b) => {
        const diff = matchCount(b) - matchCount(a);
        if (diff !== 0) return diff;
        return a.name.localeCompare(b.name, 'vi');
      });
    }

    return list;
  }, [conditionFilter, doctors, sortValue, surveyRecommendedCatalogIds]);

  const totalFixedPrice = useMemo(() => {
    if (!selectedDoctor || !selectedFixed) return 0;
    const pkg = selectedDoctor.packages.find((p) => p.id === selectedFixed.packageId);
    if (!pkg) return 0;
    const base = parseVndFromText(pkg.priceText);
    const addOnTotal = addOns.reduce((sum, a) => sum + a.qty * a.unitPrice, 0);
    return base + addOnTotal;
  }, [addOns, selectedDoctor, selectedFixed]);

  const totalCustomPrice = useMemo(() => {
    const { days, minutesCall, onlineAppt, offlineAppt } = customConfig;
    return days * customUnitPrices.day + minutesCall * customUnitPrices.minute + onlineAppt * customUnitPrices.online + offlineAppt * customUnitPrices.offline;
  }, [customConfig, customUnitPrices]);

  const currentTotal = useMemo(() => {
    // Demo: if we are on config-custom, use custom total.
    if (screen === 'config-custom' || screen === 'payment') {
      // when payment used, decide by whether selectedFixed exists
      return selectedFixed ? totalFixedPrice : totalCustomPrice;
    }
    return selectedFixed ? totalFixedPrice : totalCustomPrice;
  }, [screen, selectedFixed, totalFixedPrice, totalCustomPrice]);

  const doctorForOrder = selectedDoctor ?? doctors[0];

  const fixedPkgForOrder = useMemo(() => {
    if (selectedDoctor && selectedFixed) {
      return (
        selectedDoctor.packages.find((p) => p.id === selectedFixed.packageId) ?? null
      );
    }
    return doctors[0].packages.find((p) => p.featured) ?? doctors[0].packages[0] ?? null;
  }, [doctors, selectedDoctor, selectedFixed]);

  const fixedBasePrice = useMemo(() => {
    return fixedPkgForOrder ? parseVndFromText(fixedPkgForOrder.priceText) : 0;
  }, [fixedPkgForOrder]);

  const fixedAddOnTotal = useMemo(() => {
    return addOns.reduce((sum, a) => sum + a.qty * a.unitPrice, 0);
  }, [addOns]);

  const fixedOrderTotal = fixedBasePrice + fixedAddOnTotal;

  const goBrowse = () => setQueryScreen('browse');
  const goSurvey = () => setQueryScreen('survey');
  const goConfigFixed = () => setQueryScreen('config-fixed');
  const goConfigCustom = () => setQueryScreen('config-custom');
  const goPayment = () => setQueryScreen('payment');
  const goConfirmation = () => setQueryScreen('confirmation');
  const goDashboard = () => setQueryScreen('dashboard');
  const goConfigSmart = () => {
    if (selectedFixed && selectedDoctor) goConfigFixed();
    else if (selectedDoctor) goConfigCustom();
    else goBrowse();
  };

  const onSelectFixedPackage = (doctor: Doctor, pkg: FixedPackage) => {
    setSelectedDoctor(doctor);
    setSelectedFixed({ doctorId: doctor.id, packageId: pkg.id });
    setConditionFilter('Tất cả');
    const tpl = getPlatformPackageById(pkg.catalogId);
    const add = addonUnitPricesFromTemplate(tpl);
    setAddOns((prev) =>
      prev.map((a) => {
        if (a.id === 'days') return { ...a, qty: 0 };
        if (a.id === 'minutesCall')
          return { ...a, unitPrice: add.minute, qty: pkg.minutesCall >= 20 ? 0 : 10 };
        if (a.id === 'onlineAppt')
          return { ...a, unitPrice: add.online, qty: pkg.online >= 4 ? 0 : 1 };
        if (a.id === 'offlineAppt')
          return { ...a, unitPrice: add.offline, qty: pkg.offline >= 1 ? 0 : 0 };
        return a;
      }),
    );
    setQueryScreen('config-fixed');
  };

  const onSelectCustom = (doctor: Doctor) => {
    setSelectedDoctor(doctor);
    setSelectedFixed(null);
    setCustomConfig({ days: 30, minutesCall: 30, onlineAppt: 2, offlineAppt: 1 });
    setQueryScreen('config-custom');
  };

  const Divider = () => <div style={{ height: 1, background: '#E5E5E3', marginTop: 8, marginBottom: 8 }} />;

  const patientFlowNavItems = [
    { key: 'dashboard' as const, label: 'Trang chủ', onClick: goDashboard, active: screen === 'dashboard' },
    { key: 'browse' as const, label: 'Chọn bác sĩ', onClick: goBrowse, active: screen === 'browse' },
    { key: 'survey' as const, label: 'Khảo sát', onClick: goSurvey, active: screen === 'survey' },
    {
      key: 'config' as const,
      label: 'Cấu hình gói',
      onClick: goConfigSmart,
      active: screen === 'config-fixed' || screen === 'config-custom',
    },
    { key: 'payment' as const, label: 'Thanh toán', onClick: goPayment, active: screen === 'payment' },
    { key: 'confirmation' as const, label: 'Hoàn tất', onClick: goConfirmation, active: screen === 'confirmation' },
  ];

  return (
    <div style={{ background: '#ffffff', color: '#001f2a', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <nav
        aria-label="Luồng bệnh nhân"
        style={{ borderBottom: '0.5px solid #E5E5E3', background: '#ffffff' }}
      >
        <div
          style={{
            maxWidth: 1100,
            margin: '0 auto',
            padding: '12px 24px',
            display: 'flex',
            flexWrap: 'wrap',
            gap: 8,
            alignItems: 'center',
          }}
        >
          <span style={{ fontSize: 12, color: '#5F5E5A', fontWeight: 500, marginRight: 4 }}>Luồng BN</span>
          {patientFlowNavItems.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={item.onClick}
              style={{
                fontSize: 12,
                fontWeight: 500,
                padding: '6px 10px',
                borderRadius: 6,
                border: item.active ? '1px solid #1D9E75' : '0.5px solid #E5E5E3',
                background: item.active ? '#E1F5EE' : '#ffffff',
                color: item.active ? '#085041' : '#5F5E5A',
                cursor: 'pointer',
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      </nav>

      {screen === 'dashboard' ? (
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: 24 }}>
          {/* WELCOME ROW */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <div>
              <div style={{ fontSize: 20, fontWeight: 500 }}>Xin chào, Phạm Linh</div>
              <div style={{ fontSize: 13, color: '#5F5E5A', marginTop: 2 }}>Thứ Sáu, 20 tháng 3 năm 2026</div>
            </div>
            <PrimaryButton onClick={goBrowse} disabled={false} full={false} children="Mua gói theo dõi" />
          </div>

          {/* HERO BANNER */}
          <div style={{ width: '100%', background: '#E1F5EE', borderRadius: 14, padding: '24px 28px', marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ minWidth: 0 }}>
              <div style={{ background: '#1D9E75', color: '#ffffff', borderRadius: 20, padding: '3px 10px', fontSize: 11, fontWeight: 500, display: 'inline-block', marginBottom: 8 }}>
                Dịch vụ mới
              </div>
              <div style={{ fontSize: 18, fontWeight: 500, color: '#085041' }}>Theo dõi sức khỏe cùng bác sĩ của bạn</div>
              <div style={{ fontSize: 13, color: '#0F6E56', marginTop: 4, marginBottom: 16 }}>
                Chọn gói phù hợp, kết nối thiết bị và được theo dõi liên tục.
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <PrimaryButton onClick={goBrowse} disabled={false} full={false} children="Khám phá gói ngay" />
                <OutlinedTealButton onClick={goSurvey} disabled={false} full={false} children="Làm khảo sát sức khỏe" />
              </div>
            </div>
            <div style={{ minWidth: 180, textAlign: 'right' }}>
              <div style={{ fontSize: 32, fontWeight: 500, color: '#085041' }}>1.250</div>
              <div style={{ fontSize: 12, color: '#0F6E56', marginTop: 4 }}>bác sĩ đang hoạt động</div>
            </div>
          </div>

          {/* QUICK STATS */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 24 }}>
            {[
              { value: '—', label: 'Gói hiện tại', sub: 'Chưa có gói nào' },
              { value: '0', label: 'Lần đo hôm nay', sub: '' },
              { value: '—', label: 'Lịch hẹn tiếp theo', sub: '' },
            ].map((m, idx) => (
              <div key={idx} style={{ background: '#F9F9F8', borderRadius: 10, padding: 16 }}>
                <div style={{ fontSize: 22, fontWeight: 500 }}>{m.value}</div>
                <div style={{ fontSize: 12, color: '#5F5E5A', marginTop: 4, fontWeight: 500 }}>{m.label}</div>
                {m.sub ? <div style={{ fontSize: 11, color: '#5F5E5A', marginTop: 2 }}>{m.sub}</div> : null}
              </div>
            ))}
          </div>

          {/* FEATURED DOCTORS ROW */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div style={{ fontSize: 15, fontWeight: 500 }}>Bác sĩ nổi bật</div>
            <a href="#" onClick={(e) => { e.preventDefault(); goBrowse(); }} style={{ fontSize: 13, fontWeight: 500, color: '#1D9E75', textDecoration: 'none' }}>
              Xem tất cả →
            </a>
          </div>

          <div style={{ display: 'flex', gap: 14, overflow: 'hidden' }}>
            {featuredDoctorCards.map((d) => (
              <div
                key={d.id}
                style={{
                  background: '#ffffff',
                  border: '0.5px solid #E5E5E3',
                  borderRadius: 12,
                  padding: 16,
                  width: 340,
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <div style={{ width: 40, height: 40, borderRadius: 999, background: '#E1F5EE', color: '#085041', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, fontWeight: 500 }}>
                  {d.initials}
                </div>
                <div style={{ marginTop: 10, fontSize: 14, fontWeight: 500 }}>{d.name}</div>
                <div style={{ fontSize: 12, color: '#5F5E5A', marginTop: 2 }}>{d.specialty} · {d.hospital}</div>
                <div style={{ fontSize: 12, color: '#BA7517', marginTop: 4 }}>★ {d.rating.toFixed(1)}</div>
                <div style={{ fontSize: 13, color: '#1D9E75', marginTop: 6 }}>{d.priceFromText}</div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDoctor(d);
                    setSelectedFixed(null);
                    setQueryScreen('browse');
                  }}
                  className="w-full"
                  style={{ marginTop: 12, background: '#ffffff', border: '0.5px solid #1D9E75', color: '#1D9E75', borderRadius: 6, padding: 7, cursor: 'pointer', fontSize: 12, fontWeight: 500 }}
                >
                  Xem gói
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {screen === 'browse' ? (
        <div style={{ maxWidth: 1000, margin: '0 auto', padding: 24 }}>
          {/* PAGE TITLE */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
            <div>
              <div style={{ fontSize: 22, fontWeight: 500 }}>Chọn bác sĩ & gói dịch vụ</div>
              <div style={{ fontSize: 13, color: '#5F5E5A', marginTop: 2 }}>1.250 bác sĩ đang hoạt động</div>
            </div>
            <OutlinedTealButton onClick={goSurvey} disabled={false} full={false} children="Làm khảo sát để được gợi ý" />
          </div>

          {surveyRecommendedCatalogIds.length > 0 ? (
            <div
              style={{
                border: '1px solid #1D9E75',
                borderRadius: 12,
                padding: '18px 20px',
                marginBottom: 22,
                background: 'linear-gradient(180deg, #F4FBF8 0%, #ffffff 52%)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: 12,
                  marginBottom: 16,
                }}
              >
                <div>
                  <div style={{ fontSize: 16, fontWeight: 600, color: '#085041' }}>Bác sĩ & gói phù hợp (theo khảo sát)</div>
                  <div style={{ fontSize: 12, color: '#5F5E5A', marginTop: 4, maxWidth: 620 }}>
                    Kết quả tầm soát đái tháo đường — chọn gói để sang bước cấu hình. Danh sách bác sĩ bên dưới đã ưu tiên theo số gói khớp gợi ý khi sắp xếp mục Phù hợp nhất.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={clearSurveyRecommendations}
                  style={{
                    border: '0.5px solid #E5E5E3',
                    background: '#ffffff',
                    borderRadius: 8,
                    padding: '8px 12px',
                    fontSize: 12,
                    fontWeight: 500,
                    color: '#5F5E5A',
                    cursor: 'pointer',
                  }}
                >
                  Xóa gợi ý khảo sát
                </button>
              </div>

              {surveyMatchedDoctorPackageRows.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
                  {surveyMatchedDoctorPackageRows.map(({ doctor, pkgs }) => (
                    <div key={doctor.id}>
                      <div style={{ display: 'flex', alignItems: 'center', marginBottom: 10 }}>
                        <div
                          style={{
                            width: 36,
                            height: 36,
                            borderRadius: 999,
                            background: '#E1F5EE',
                            color: '#085041',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: 14,
                            fontWeight: 600,
                          }}
                        >
                          {doctor.initials}
                        </div>
                        <div style={{ marginLeft: 10 }}>
                          <div style={{ fontSize: 14, fontWeight: 600 }}>{doctor.name}</div>
                          <div style={{ fontSize: 12, color: '#5F5E5A' }}>
                            {doctor.specialty} · {doctor.hospital}
                          </div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: 10, overflowX: 'auto', paddingBottom: 4 }}>
                        {pkgs.map((pkg) => (
                          <div
                            key={pkg.id}
                            role="button"
                            tabIndex={0}
                            onClick={() => onSelectFixedPackage(doctor, pkg)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                onSelectFixedPackage(doctor, pkg);
                              }
                            }}
                            style={{
                              minWidth: 230,
                              border: '2px solid #1D9E75',
                              borderRadius: 10,
                              background: '#ffffff',
                              padding: '14px 16px',
                              cursor: 'pointer',
                            }}
                          >
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', marginBottom: 6 }}>
                              <span
                                style={{
                                  display: 'inline-block',
                                  background: '#E1F5EE',
                                  color: '#085041',
                                  borderRadius: 4,
                                  padding: '2px 8px',
                                  fontSize: 11,
                                  fontWeight: 600,
                                }}
                              >
                                Gợi ý khảo sát
                              </span>
                              <span
                                style={{
                                  display: 'inline-block',
                                  background: '#F1EFE8',
                                  color: '#5F5E5A',
                                  borderRadius: 4,
                                  padding: '2px 8px',
                                  fontSize: 11,
                                  fontWeight: 500,
                                }}
                              >
                                {pkg.durationLabel}
                              </span>
                            </div>
                            <div style={{ fontSize: 14, fontWeight: 500, color: '#001f2a' }}>{pkg.name}</div>
                            <div style={{ fontSize: 16, fontWeight: 500, color: '#1D9E75', marginTop: 4 }}>{pkg.priceText}</div>
                            <div style={{ marginTop: 12 }}>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onSelectFixedPackage(doctor, pkg);
                                }}
                                style={{
                                  width: '100%',
                                  background: '#1D9E75',
                                  color: '#ffffff',
                                  borderRadius: 6,
                                  padding: 8,
                                  fontSize: 12,
                                  fontWeight: 500,
                                  cursor: 'pointer',
                                  border: 'none',
                                }}
                              >
                                Chọn gói này
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div>
                  <div style={{ fontSize: 13, color: '#5F5E5A', marginBottom: 10 }}>
                    Chưa có bác sĩ demo khớp gói gợi ý — danh mục gói phù hợp kết quả khảo sát:
                  </div>
                  <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: '#001f2a' }}>
                    {surveyRecommendedCatalogIds.map((cid) => {
                      const t = getPlatformPackageById(cid);
                      return (
                        <li key={cid} style={{ marginBottom: 6 }}>
                          {t ? (
                            <>
                              <span style={{ fontWeight: 500 }}>{t.name}</span>
                              <span style={{ color: '#5F5E5A' }}>
                                {' '}
                                — {t.durationLabel} · từ {formatVndText(t.referencePriceVnd)}
                              </span>
                            </>
                          ) : (
                            cid
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>
          ) : null}

          {/* SURVEY NUDGE BANNER */}
          {surveyRecommendedCatalogIds.length === 0 ? (
            <div style={{ background: '#E1F5EE', borderRadius: 10, padding: '14px 18px', marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 500, color: '#085041' }}>Chưa biết chọn gói phù hợp?</div>
                <div style={{ fontSize: 12, color: '#0F6E56', marginTop: 2 }}>
                  Khảo sát tầm soát đái tháo đường — hệ thống gợi ý gói phù hợp theo hướng dẫn chuyên môn.
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <PrimaryButton onClick={goSurvey} disabled={false} full={false} children="Bắt đầu khảo sát" />
                <a href="#" onClick={(e) => { e.preventDefault(); setQueryScreen('config-fixed'); }} style={{ fontSize: 12, color: '#0F6E56', textDecoration: 'none', fontWeight: 500 }}>
                  Bỏ qua
                </a>
              </div>
            </div>
          ) : null}

          {/* FILTER BAR */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
            {['Tất cả', 'Tim mạch', 'Huyết áp', 'Tiểu đường', 'Thận mạn', 'Giảm cân'].map((f) => (
              <Chip key={f} active={conditionFilter === f} onClick={() => setConditionFilter(f)}>
                {f}
              </Chip>
            ))}
            <div style={{ marginLeft: 'auto', minWidth: 220 }}>
              <div style={{ fontSize: 13, fontWeight: 500, color: '#5F5E5A', marginBottom: 6 }}>Sắp xếp</div>
              <select
                value={sortValue}
                onChange={(e) => setSortValue(e.target.value)}
                className="w-full"
                style={{ height: 44, border: '0.5px solid #E5E5E3', borderRadius: 8, background: '#ffffff', color: '#5F5E5A', padding: '0 14px' }}
              >
                <option>Phù hợp nhất ↓</option>
                <option>Giá thấp → cao</option>
                <option>Giá cao → thấp</option>
              </select>
            </div>
          </div>

          {/* DOCTOR BLOCKS */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {browseDoctors.map((d) => (
              <div key={d.id}>
                {/* DOCTOR ROW */}
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <div style={{ width: 36, height: 36, borderRadius: 999, background: '#E1F5EE', color: '#085041', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, fontWeight: 500 }}>
                    {d.initials}
                  </div>
                  <div style={{ marginLeft: 10 }}>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>{d.name}</div>
                    <div style={{ fontSize: 12, color: '#5F5E5A', marginTop: 2 }}>{d.specialty} · {d.hospital}</div>
                  </div>
                  <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: 12, color: '#BA7517', fontWeight: 500 }}>★ {d.rating.toFixed(1)}</span>
                  </div>
                </div>

                {/* PACKAGE CARDS ROW */}
                <div style={{ display: 'flex', gap: 10, overflowX: 'auto', paddingTop: 12 }}>
                  {d.packages.map((pkg) => {
                    const isFeatured = !!pkg.featured;
                    const isSurveySuggested =
                      surveyRecommendedCatalogIds.length > 0 && surveyRecommendedCatalogIds.includes(pkg.catalogId);
                    return (
                      <div
                        key={pkg.id}
                        style={{
                          minWidth: 230,
                          border: isSurveySuggested || isFeatured ? '2px solid #1D9E75' : '0.5px solid #E5E5E3',
                          borderRadius: 10,
                          background: '#ffffff',
                          padding: '14px 16px',
                          cursor: 'pointer',
                        }}
                        onClick={() => onSelectFixedPackage(d, pkg)}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                          <span style={{ display: 'inline-block', background: '#F1EFE8', color: '#5F5E5A', borderRadius: 4, padding: '2px 8px', fontSize: 11, fontWeight: 500, marginBottom: 6 }}>
                            {pkg.durationLabel}
                          </span>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, justifyContent: 'flex-end' }}>
                            {isSurveySuggested ? (
                              <span style={{ background: '#E1F5EE', color: '#085041', borderRadius: 4, padding: '1px 6px', fontSize: 10, fontWeight: 600 }}>
                                Gợi ý khảo sát
                              </span>
                            ) : null}
                            {isFeatured ? (
                              <span style={{ background: '#E1F5EE', color: '#085041', borderRadius: 4, padding: '1px 6px', fontSize: 10, fontWeight: 500 }}>
                                Phổ biến nhất
                              </span>
                            ) : null}
                          </div>
                        </div>
                        <div style={{ fontSize: 14, fontWeight: 500, marginTop: 6, color: '#001f2a' }}>{pkg.name}</div>
                        <div style={{ fontSize: 16, fontWeight: 500, color: '#1D9E75', marginTop: 4 }}>{pkg.priceText}</div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 8 }}>
                          <span style={{ border: '0.5px solid #E5E5E3', borderRadius: 4, padding: '2px 6px', fontSize: 11, color: '#5F5E5A', fontWeight: 500 }}>
                            {pkg.messagesIncluded} tin
                          </span>
                          <span style={{ border: '0.5px solid #E5E5E3', borderRadius: 4, padding: '2px 6px', fontSize: 11, color: '#5F5E5A', fontWeight: 500 }}>
                            PH: {pkg.responseTimeLabel}
                          </span>
                          <span style={{ border: '0.5px solid #E5E5E3', borderRadius: 4, padding: '2px 6px', fontSize: 11, color: '#5F5E5A', fontWeight: 500 }}>
                            {pkg.minutesCall} phút gọi
                          </span>
                          <span style={{ border: '0.5px solid #E5E5E3', borderRadius: 4, padding: '2px 6px', fontSize: 11, color: '#5F5E5A', fontWeight: 500 }}>
                            {pkg.online} online
                          </span>
                          <span style={{ border: '0.5px solid #E5E5E3', borderRadius: 4, padding: '2px 6px', fontSize: 11, color: '#5F5E5A', fontWeight: 500 }}>
                            {pkg.offline} offline
                          </span>
                          <span style={{ border: '0.5px solid #E5E5E3', borderRadius: 4, padding: '2px 6px', fontSize: 11, color: '#5F5E5A', fontWeight: 500 }}>
                            Theo dõi {pkg.monitoringPerDay}/ngày
                          </span>
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 6 }}>
                          {pkg.devices.length > 0 ? (
                            pkg.devices.map((x) => (
                              <span key={x} style={{ background: '#F1EFE8', color: '#5F5E5A', borderRadius: 4, padding: '2px 6px', fontSize: 11, fontWeight: 500 }}>
                                {x}
                              </span>
                            ))
                          ) : (
                            <span style={{ background: '#F9F9F8', color: '#5F5E5A', borderRadius: 4, padding: '2px 6px', fontSize: 11, fontWeight: 500 }}>
                              {devicesSummaryLabel(pkg.devices)}
                            </span>
                          )}
                        </div>
                        <div style={{ marginTop: 12 }}>
                          <button type="button" style={{ width: '100%', background: '#1D9E75', color: '#ffffff', borderRadius: 6, padding: 8, fontSize: 12, fontWeight: 500, cursor: 'pointer' }}>
                            Chọn gói này
                          </button>
                        </div>
                      </div>
                    );
                  })}

                  {/* CUSTOM PACKAGE CARD */}
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => onSelectCustom(d)}
                    style={{
                      minWidth: 230,
                      border: '1.5px dashed #1D9E75',
                      borderRadius: 10,
                      padding: '14px 16px',
                      background: '#ffffff',
                      cursor: 'pointer',
                    }}
                  >
                    <span style={{ display: 'inline-block', background: '#E1F5EE', color: '#085041', borderRadius: 20, padding: '3px 10px', fontSize: 11, fontWeight: 500, marginBottom: 6 }}>
                      Tự tạo
                    </span>
                    <div style={{ fontSize: 14, fontWeight: 500, color: '#085041', marginTop: 6 }}>Gói tự tạo</div>
                    <div style={{ fontSize: 12, color: '#0F6E56', marginTop: 4 }}>
                      Tự chọn số ngày, phút gọi và số buổi
                    </div>
                    <div style={{ fontSize: 13, color: '#5F5E5A', marginTop: 6 }}>Tính theo đơn giá</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                      <span style={{ background: '#F1EFE8', color: '#5F5E5A', borderRadius: 4, padding: '2px 6px', fontSize: 11, fontWeight: 500 }}>
                        35k đ/ngày
                      </span>
                      <span style={{ background: '#F1EFE8', color: '#5F5E5A', borderRadius: 4, padding: '2px 6px', fontSize: 11, fontWeight: 500 }}>
                        3k đ/phút gọi
                      </span>
                      <span style={{ background: '#F1EFE8', color: '#5F5E5A', borderRadius: 4, padding: '2px 6px', fontSize: 11, fontWeight: 500 }}>
                        300k đ/online
                      </span>
                      <span style={{ background: '#F1EFE8', color: '#5F5E5A', borderRadius: 4, padding: '2px 6px', fontSize: 11, fontWeight: 500 }}>
                        350k đ/offline
                      </span>
                    </div>
                    <div style={{ marginTop: 12 }}>
                      <button
                        type="button"
                        onClick={() => onSelectCustom(d)}
                        style={{
                          width: '100%',
                          background: '#ffffff',
                          border: '0.5px solid #1D9E75',
                          color: '#1D9E75',
                          borderRadius: 6,
                          padding: 8,
                          fontSize: 12,
                          fontWeight: 500,
                          cursor: 'pointer',
                        }}
                      >
                        Tự cấu hình →
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div
            style={{
              marginTop: 32,
              paddingTop: 20,
              borderTop: '0.5px solid #E5E5E3',
              display: 'flex',
              flexWrap: 'wrap',
              gap: 12,
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <OutlinedGrayButton onClick={goDashboard} disabled={false} full={false} children="Về trang chủ" />
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <OutlinedTealButton onClick={goSurvey} disabled={false} full={false} children="Làm khảo sát" />
              <PrimaryButton
                onClick={goConfigSmart}
                disabled={!selectedDoctor && !selectedFixed}
                full={false}
                children="Tiếp tục đặt gói"
              />
            </div>
          </div>
        </div>
      ) : null}

      {screen === 'survey' ? (
        <DiabetesScreeningSurvey
          goDashboard={goDashboard}
          goBrowse={() => setQueryScreen('browse')}
          goConfigSmart={goConfigSmart}
        />
      ) : null}

      {/* For brevity, remaining screens are stubbed but keep navigation buttons usable.
          We'll extend them after you confirm layout style direction. */}
      {screen === 'config-fixed' ? (
        <div style={{ maxWidth: 900, margin: '0 auto', padding: 24 }}>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 12,
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 8,
            }}
          >
            <div style={{ color: '#5F5E5A', fontSize: 13 }}>← {doctorForOrder.name}</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <button
                type="button"
                onClick={goDashboard}
                style={{ border: 'none', background: 'transparent', color: '#1D9E75', fontSize: 12, fontWeight: 500, cursor: 'pointer' }}
              >
                Về trang chủ
              </button>
              <button
                type="button"
                onClick={goBrowse}
                style={{ border: 'none', background: 'transparent', color: '#5F5E5A', fontSize: 12, fontWeight: 500, cursor: 'pointer' }}
              >
                Đổi bác sĩ / gói
              </button>
            </div>
          </div>
          <div style={{ fontSize: 22, fontWeight: 500, marginBottom: 24 }}>Tùy chỉnh gói của bạn</div>

          <div style={{ display: 'grid', gridTemplateColumns: '58% 40%', gap: 24 }}>
            <div>
              <div style={{ background: '#F9F9F8', borderRadius: 10, padding: '14px 16px', marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 500 }}>{fixedPkgForOrder?.name ?? 'Gói theo dõi'}</div>
                  <div style={{ fontSize: 12, color: '#5F5E5A', marginTop: 2 }}>
                    {doctorForOrder.name} · {fixedPkgForOrder?.durationLabel ?? '—'}
                  </div>
                </div>
                <a href="#" onClick={(e) => { e.preventDefault(); setQueryScreen('browse'); }} style={{ fontSize: 12, color: '#1D9E75', textDecoration: 'none', fontWeight: 500 }}>
                  Đổi gói
                </a>
              </div>

              <div style={{ background: '#ffffff', border: '0.5px solid #E5E5E3', borderRadius: 12, padding: '14px 16px' }}>
                <div style={{ fontSize: 13, fontWeight: 500, color: '#5F5E5A', marginBottom: 8 }}>Đã bao gồm trong gói</div>
                <div style={{ background: '#F9F9F8', borderRadius: 10, padding: '14px 16px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14 }}>
                    {fixedPkgForOrder
                      ? (
                          [
                            ['Thiết bị', devicesSummaryLabel(fixedPkgForOrder.devices)],
                            ['Tin nhắn', `${fixedPkgForOrder.messagesIncluded} lần`],
                            ['Phản hồi tin nhắn', fixedPkgForOrder.responseTimeLabel],
                            ['Phút gọi', `${fixedPkgForOrder.minutesCall} phút`],
                            ['Khám online', `${fixedPkgForOrder.online} buổi`],
                            ['Khám offline', `${fixedPkgForOrder.offline} buổi`],
                            ['Theo dõi chỉ số', `${fixedPkgForOrder.monitoringPerDay} lần/ngày`],
                          ] as const
                        ).map((x) => (
                          <div key={x[0]}>
                            <div style={{ fontSize: 11, color: '#5F5E5A', fontWeight: 500, marginBottom: 1 }}>{x[0]}</div>
                            <div style={{ fontSize: 13, fontWeight: 500, color: '#001f2a' }}>{x[1]}</div>
                          </div>
                        ))
                      : null}
                  </div>
                </div>
              </div>

              <div style={{ marginTop: 20 }}>
                <div style={{ fontSize: 13, fontWeight: 500 }}>Thêm dịch vụ</div>
                <div style={{ fontSize: 12, color: '#5F5E5A', marginTop: 4, marginBottom: 12 }}>Tùy chọn — tính thêm theo đơn giá</div>
                <div style={{ borderBottom: '0.5px solid #E5E5E3', paddingTop: 12, paddingBottom: 12 }}>
                  {addOns.map((a) => (
                    <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '0.5px solid #E5E5E3' }}>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 500 }}>{a.label}</div>
                        <div style={{ fontSize: 12, color: '#5F5E5A', marginTop: 2, fontWeight: 400 }}>{a.unitLabel}</div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div>
                          <Stepper
                            value={a.qty}
                            min={0}
                            max={999}
                            step={1}
                            onChange={(v) =>
                              setAddOns((p) => p.map((x) => (x.id === a.id ? { ...x, qty: v } : x)))
                            }
                          />
                        </div>
                        <div style={{ minWidth: 72, textAlign: 'right', fontSize: 12, color: '#1D9E75', fontWeight: 500 }}>
                          + {formatVnd(a.qty * a.unitPrice)}đ
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div style={{ position: 'sticky', top: 20, alignSelf: 'start' }}>
              <div style={{ background: '#ffffff', border: '0.5px solid #E5E5E3', borderRadius: 12, padding: 20 }}>
                <div style={{ fontSize: 15, fontWeight: 500, marginBottom: 16 }}>Tóm tắt đơn hàng</div>

                <div style={{ display: 'flex', alignItems: 'center', marginBottom: 14 }}>
                  <div style={{ width: 28, height: 28, borderRadius: 999, background: '#E1F5EE', color: '#085041', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 500, marginRight: 10 }}>
                    {doctorForOrder.initials}
                  </div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{doctorForOrder.name}</div>
                    <div style={{ fontSize: 12, color: '#5F5E5A', marginTop: 2 }}>{doctorForOrder.specialty}</div>
                  </div>
                </div>

                <Divider />
                <div style={{ fontSize: 13, color: '#5F5E5A', fontWeight: 500, marginBottom: 10, display: 'grid', gap: 6 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Gói {fixedPkgForOrder?.durationLabel ?? '3 tháng'}</span>
                    <span style={{ color: '#001f2a' }}>{`${formatVnd(fixedBasePrice)}đ`}</span>
                  </div>
                  {(() => {
                    const minutes = addOns.find((a) => a.id === 'minutesCall');
                    const online = addOns.find((a) => a.id === 'onlineAppt');
                    const offline = addOns.find((a) => a.id === 'offlineAppt');
                    const days = addOns.find((a) => a.id === 'days');

                    const rows: React.ReactNode[] = [];
                    if (days && days.qty > 0) {
                      rows.push(
                        <div key="days" style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span>+ {days.qty} ngày</span>
                          <span style={{ color: '#1D9E75', fontWeight: 500 }}>{`+${formatVnd(days.qty * days.unitPrice)}đ`}</span>
                        </div>,
                      );
                    }
                    if (minutes && minutes.qty > 0) {
                      rows.push(
                        <div key="min" style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span>+ {minutes.qty} phút gọi</span>
                          <span style={{ color: '#1D9E75', fontWeight: 500 }}>{`+${formatVnd(minutes.qty * minutes.unitPrice)}đ`}</span>
                        </div>,
                      );
                    }
                    if (online && online.qty > 0) {
                      rows.push(
                        <div key="online" style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span>+ {online.qty} online appt.</span>
                          <span style={{ color: '#1D9E75', fontWeight: 500 }}>{`+${formatVnd(online.qty * online.unitPrice)}đ`}</span>
                        </div>,
                      );
                    }
                    if (offline && offline.qty > 0) {
                      rows.push(
                        <div key="offline" style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span>+ {offline.qty} offline appt.</span>
                          <span style={{ color: '#1D9E75', fontWeight: 500 }}>{`+${formatVnd(offline.qty * offline.unitPrice)}đ`}</span>
                        </div>,
                      );
                    }

                    return rows;
                  })()}
                </div>
                <Divider />

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ color: '#5F5E5A', fontSize: 14, fontWeight: 500 }}>Tổng cộng</div>
                  <div style={{ color: '#1D9E75', fontSize: 18, fontWeight: 500 }}>{`${formatVnd(fixedOrderTotal)}đ`}</div>
                </div>

                <div style={{ marginTop: 12, background: '#FAEEDA', borderRadius: 8, padding: '10px 12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#633806', fontSize: 13, fontWeight: 500 }}>
                    <span>Đặt cọc hôm nay</span>
                    <span>2.000.000đ</span>
                  </div>
                  <div style={{ marginTop: 4, fontSize: 11, color: '#854F0B', fontWeight: 400 }}>
                    Số tiền còn lại thanh toán khi bắt đầu gói
                  </div>
                </div>

                <div style={{ marginTop: 14 }}>
                  <button type="button" style={{ width: '100%', background: '#1D9E75', color: '#ffffff', borderRadius: 8, height: 44, fontSize: 13, fontWeight: 500, cursor: 'pointer' }} onClick={goPayment}>
                    Tiến hành thanh toán
                  </button>
                </div>
                <div style={{ marginTop: 8, fontSize: 11, color: '#5F5E5A', textAlign: 'center', fontWeight: 400 }}>
                  Bằng cách tiếp tục, bạn đồng ý với điều khoản dịch vụ
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {screen === 'config-custom' ? (
        <div style={{ maxWidth: 900, margin: '0 auto', padding: 24 }}>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 12,
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 8,
            }}
          >
            <div style={{ color: '#5F5E5A', fontSize: 13 }}>
              ← {selectedDoctor?.name ?? 'BS. Lê Mạnh Tường'}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <button
                type="button"
                onClick={goDashboard}
                style={{ border: 'none', background: 'transparent', color: '#1D9E75', fontSize: 12, fontWeight: 500, cursor: 'pointer' }}
              >
                Về trang chủ
              </button>
              <button
                type="button"
                onClick={goBrowse}
                style={{ border: 'none', background: 'transparent', color: '#5F5E5A', fontSize: 12, fontWeight: 500, cursor: 'pointer' }}
              >
                Đổi bác sĩ / gói
              </button>
            </div>
          </div>
          <div style={{ fontSize: 22, fontWeight: 500, marginBottom: 24 }}>Tự tạo gói của bạn</div>
          <div style={{ display: 'grid', gridTemplateColumns: '58% 40%', gap: 24 }}>
            <div>
              <div style={{ background: '#E1F5EE', borderRadius: 10, padding: '12px 16px', marginBottom: 20 }}>
                <div style={{ color: '#085041', fontSize: 13, fontWeight: 500 }}>
                  Tự chọn từng thứ theo nhu cầu thực tế. Giá tính tự động.
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                {[
                  { key: 'days', label: 'Số ngày theo dõi', unitPrice: customUnitPrices.day, suffix: 'ngày', min: 1, max: 180 },
                  { key: 'minutesCall', label: 'Phút gọi', unitPrice: customUnitPrices.minute, suffix: 'phút', min: 0, max: 300 },
                  { key: 'onlineAppt', label: 'Online appointment', unitPrice: customUnitPrices.online, suffix: 'lần', min: 0, max: 50 },
                  { key: 'offlineAppt', label: 'Offline appointment', unitPrice: customUnitPrices.offline, suffix: 'lần', min: 0, max: 50 },
                ].map((f) => {
                  if (f.key === 'days') {
                    return (
                      <div key={f.key}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                          <div style={{ fontSize: 13, fontWeight: 500 }}>{f.label}</div>
                          <div style={{ fontSize: 12, color: '#1D9E75', fontWeight: 500 }}>{formatVnd(f.unitPrice)}đ / {f.suffix}</div>
                        </div>
                        <input
                          type="number"
                          value={customConfig.days}
                          onChange={(e) => setCustomConfig((p) => ({ ...p, days: clamp(Number(e.target.value), f.min, f.max) }))}
                          style={{ width: '100%', height: 48, border: '0.5px solid #D1D1CF', borderRadius: 8, paddingLeft: 10, paddingRight: 36, fontSize: 16, fontWeight: 500 }}
                        />
                        <span style={{ position: 'relative', left: -34, float: 'right', marginTop: -40, fontSize: 13, color: '#5F5E5A', fontWeight: 500 }}>{f.suffix}</span>
                        <div style={{ marginTop: 16 }}>
                          <input
                            type="range"
                            min={f.min}
                            max={f.max}
                            value={customConfig.days}
                            onChange={(e) => setCustomConfig((p) => ({ ...p, days: Number(e.target.value) }))}
                            style={{ width: '100%' }}
                          />
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#5F5E5A', marginTop: 10, fontWeight: 500 }}>
                            <span>{f.min} ngày</span>
                            <span>{f.max} ngày</span>
                          </div>
                        </div>
                      </div>
                    );
                  }
                  if (f.key === 'minutesCall') {
                    return (
                      <div key={f.key}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                          <div style={{ fontSize: 13, fontWeight: 500 }}>{f.label}</div>
                          <div style={{ fontSize: 12, color: '#1D9E75', fontWeight: 500 }}>{formatVnd(f.unitPrice)}đ / {f.suffix}</div>
                        </div>
                        <input
                          type="number"
                          value={customConfig.minutesCall}
                          onChange={(e) => setCustomConfig((p) => ({ ...p, minutesCall: clamp(Number(e.target.value), f.min, f.max) }))}
                          style={{ width: '100%', height: 48, border: '0.5px solid #D1D1CF', borderRadius: 8, paddingLeft: 10, paddingRight: 36, fontSize: 16, fontWeight: 500 }}
                        />
                        <span style={{ position: 'relative', left: -34, float: 'right', marginTop: -40, fontSize: 13, color: '#5F5E5A', fontWeight: 500 }}>{f.suffix}</span>
                        <div style={{ marginTop: 16 }}>
                          <input
                            type="range"
                            min={f.min}
                            max={f.max}
                            value={customConfig.minutesCall}
                            onChange={(e) => setCustomConfig((p) => ({ ...p, minutesCall: Number(e.target.value) }))}
                            style={{ width: '100%' }}
                          />
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#5F5E5A', marginTop: 10, fontWeight: 500 }}>
                            <span>{f.min} phút</span>
                            <span>{f.max} phút</span>
                          </div>
                        </div>
                      </div>
                    );
                  }
                  if (f.key === 'onlineAppt') {
                    return (
                      <div key={f.key}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                          <div style={{ fontSize: 13, fontWeight: 500 }}>{f.label}</div>
                          <div style={{ fontSize: 12, color: '#1D9E75', fontWeight: 500 }}>{formatVnd(f.unitPrice)}đ / {f.suffix}</div>
                        </div>
                        <input
                          type="number"
                          value={customConfig.onlineAppt}
                          onChange={(e) => setCustomConfig((p) => ({ ...p, onlineAppt: clamp(Number(e.target.value), f.min, f.max) }))}
                          style={{ width: '100%', height: 48, border: '0.5px solid #D1D1CF', borderRadius: 8, paddingLeft: 10, paddingRight: 36, fontSize: 16, fontWeight: 500 }}
                        />
                        <span style={{ position: 'relative', left: -34, float: 'right', marginTop: -40, fontSize: 13, color: '#5F5E5A', fontWeight: 500 }}>{f.suffix}</span>
                        <div style={{ marginTop: 14 }}>
                          <Stepper value={customConfig.onlineAppt} min={f.min} max={f.max} onChange={(v) => setCustomConfig((p) => ({ ...p, onlineAppt: v }))} />
                        </div>
                      </div>
                    );
                  }
                  return (
                    <div key={f.key}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                        <div style={{ fontSize: 13, fontWeight: 500 }}>{f.label}</div>
                        <div style={{ fontSize: 12, color: '#1D9E75', fontWeight: 500 }}>{formatVnd(f.unitPrice)}đ / {f.suffix}</div>
                      </div>
                      <input
                        type="number"
                        value={customConfig.offlineAppt}
                        onChange={(e) => setCustomConfig((p) => ({ ...p, offlineAppt: clamp(Number(e.target.value), f.min, f.max) }))}
                        style={{ width: '100%', height: 48, border: '0.5px solid #D1D1CF', borderRadius: 8, paddingLeft: 10, paddingRight: 36, fontSize: 16, fontWeight: 500 }}
                      />
                      <span style={{ position: 'relative', left: -34, float: 'right', marginTop: -40, fontSize: 13, color: '#5F5E5A', fontWeight: 500 }}>{f.suffix}</span>
                      <div style={{ marginTop: 14 }}>
                        <Stepper value={customConfig.offlineAppt} min={f.min} max={f.max} onChange={(v) => setCustomConfig((p) => ({ ...p, offlineAppt: v }))} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div style={{ position: 'sticky', top: 20, alignSelf: 'start' }}>
              <div style={{ background: '#ffffff', border: '0.5px solid #E5E5E3', borderRadius: 12, padding: 20 }}>
                <div style={{ fontSize: 15, fontWeight: 500, marginBottom: 16 }}>Tóm tắt đơn hàng</div>
                <div style={{ fontSize: 13, color: '#5F5E5A', fontWeight: 500, marginBottom: 10, display: 'grid', gap: 6 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>{customConfig.days} ngày × {formatVnd(customUnitPrices.day)}đ</span>
                    <span style={{ color: '#001f2a' }}>{formatVnd(customConfig.days * customUnitPrices.day)}đ</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>+ {customConfig.minutesCall} phút × {formatVnd(customUnitPrices.minute)}đ</span>
                    <span style={{ color: '#1D9E75' }}>+{formatVnd(customConfig.minutesCall * customUnitPrices.minute)}đ</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>+ {customConfig.onlineAppt} online × {formatVnd(customUnitPrices.online)}đ</span>
                    <span style={{ color: '#1D9E75' }}>+{formatVnd(customConfig.onlineAppt * customUnitPrices.online)}đ</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>+ {customConfig.offlineAppt} offline × {formatVnd(customUnitPrices.offline)}đ</span>
                    <span style={{ color: '#1D9E75' }}>+{formatVnd(customConfig.offlineAppt * customUnitPrices.offline)}đ</span>
                  </div>
                </div>
                <div style={{ borderTop: '0.5px solid #E5E5E3', marginTop: 12, paddingTop: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ color: '#5F5E5A', fontSize: 14, fontWeight: 500 }}>Tổng cộng</div>
                    <div style={{ color: '#1D9E75', fontSize: 18, fontWeight: 500 }}>{formatVnd(totalCustomPrice)}đ</div>
                  </div>
                  <div style={{ marginTop: 12, background: '#E1F5EE', borderRadius: 8, padding: '10px 12px' }}>
                    <div style={{ fontSize: 12, color: '#085041', fontWeight: 400 }}>
                      Gói tự tạo thanh toán toàn bộ, không chia đặt cọc.
                    </div>
                  </div>
                  <div style={{ marginTop: 14 }}>
                    <button type="button" style={{ width: '100%', background: '#1D9E75', color: '#ffffff', borderRadius: 8, height: 44, fontSize: 13, fontWeight: 500, cursor: 'pointer' }} onClick={goPayment}>
                      Tiến hành thanh toán
                    </button>
                  </div>
                  <div style={{ marginTop: 8, fontSize: 11, color: '#5F5E5A', textAlign: 'center', fontWeight: 400 }}>
                    Bằng cách tiếp tục, bạn đồng ý với điều khoản dịch vụ
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {screen === 'payment' ? (
        <div style={{ maxWidth: 600, margin: '0 auto', padding: 24 }}>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 10,
              marginBottom: 16,
              alignItems: 'center',
            }}
          >
            <button
              type="button"
              onClick={() => (selectedFixed ? goConfigFixed() : goConfigCustom())}
              style={{ border: 'none', background: 'transparent', color: '#5F5E5A', fontSize: 13, fontWeight: 500, cursor: 'pointer' }}
            >
              ← Chỉnh lại gói
            </button>
            <span style={{ color: '#E5E5E3', fontSize: 12 }}>|</span>
            <button
              type="button"
              onClick={goBrowse}
              style={{ border: 'none', background: 'transparent', color: '#1D9E75', fontSize: 13, fontWeight: 500, cursor: 'pointer' }}
            >
              Đổi bác sĩ
            </button>
            <span style={{ color: '#E5E5E3', fontSize: 12 }}>|</span>
            <button
              type="button"
              onClick={goDashboard}
              style={{ border: 'none', background: 'transparent', color: '#5F5E5A', fontSize: 13, fontWeight: 500, cursor: 'pointer' }}
            >
              Trang chủ
            </button>
          </div>
          <div style={{ fontSize: 22, fontWeight: 500, marginBottom: 4 }}>Thanh toán</div>
          <div style={{ fontSize: 13, color: '#5F5E5A', marginBottom: 24 }}>Đặt cọc để xác nhận gói dịch vụ</div>

          <div style={{ background: '#F9F9F8', borderRadius: 10, padding: '14px 16px', marginBottom: 20 }}>
            <div style={{ display: 'grid', gap: 10 }}>
              {[
                ['Bác sĩ', doctorForOrder.name],
                [
                  'Gói',
                  selectedFixed
                    ? `Gói theo dõi chuyên sâu · ${fixedPkgForOrder?.durationLabel ?? '3 tháng'}`
                    : 'Gói tự tạo của bạn',
                ],
                ['Tổng tiền', `${formatVnd(selectedFixed ? fixedOrderTotal : totalCustomPrice)}đ`],
                ['Đặt cọc', `${formatVnd(selectedFixed ? deposit : totalCustomPrice)}đ`],
              ].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <div style={{ fontSize: 12, color: '#5F5E5A', fontWeight: 500 }}>{k}</div>
                  <div style={{ fontSize: 13, fontWeight: k === 'Đặt cọc' ? 500 : 400, color: k === 'Đặt cọc' ? '#1D9E75' : '#001f2a' }}>{v}</div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 10 }}>Phương thức thanh toán</div>

          {[
            { key: 'vnpay', label: 'VNPay' },
            { key: 'momo', label: 'Momo' },
            { key: 'bank', label: 'Chuyển khoản ngân hàng' },
          ].map((m) => {
            const selected = paymentMethod === (m.key as any);
            return (
              <button
                key={m.key}
                type="button"
                onClick={() => setPaymentMethod(m.key as any)}
                style={{
                  width: '100%',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '12px 16px',
                  border: selected ? '0.5px solid #1D9E75' : '0.5px solid #E5E5E3',
                  background: selected ? '#E1F5EE' : '#ffffff',
                  borderRadius: 8,
                  marginBottom: 8,
                  cursor: 'pointer',
                }}
              >
                <div style={{ fontSize: 13, fontWeight: 500, color: '#001f2a' }}>{m.label}</div>
                <div style={{ width: 16, height: 16, borderRadius: 999, border: '0.5px solid #D1D1CF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {selected ? <div style={{ width: 8, height: 8, borderRadius: 999, background: '#1D9E75' }} /> : null}
                </div>
              </button>
            );
          })}

          <div style={{ marginTop: 16, marginBottom: 6, fontSize: 13, fontWeight: 500 }}>Ghi chú cho bác sĩ <span style={{ fontSize: 12, color: '#5F5E5A', fontWeight: 400 }}>(tùy chọn)</span></div>
          <textarea
            value={doctorNote}
            onChange={(e) => setDoctorNote(e.target.value)}
            placeholder="Thông tin bạn muốn bác sĩ biết..."
            rows={3}
            style={{ width: '100%', border: '0.5px solid #D1D1CF', borderRadius: 8, padding: 10, fontSize: 13, fontWeight: 400, resize: 'none' }}
          />

          <button
            type="button"
            onClick={() => goConfirmation()}
            style={{ width: '100%', background: '#1D9E75', color: '#ffffff', borderRadius: 8, height: 44, fontSize: 13, fontWeight: 500, cursor: 'pointer', marginTop: 20 }}
          >
            {`Xác nhận đặt cọc · ${formatVnd(selectedFixed ? deposit : totalCustomPrice)}đ`}
          </button>

          <div style={{ textAlign: 'center', fontSize: 12, color: '#5F5E5A', marginTop: 8 }}>Thanh toán bảo mật — dữ liệu được mã hóa</div>
        </div>
      ) : null}

      {screen === 'confirmation' ? (
        <div style={{ maxWidth: 600, margin: '0 auto', padding: 24 }}>
          <div style={{ textAlign: 'center', paddingTop: 32 }}>
            <div style={{ width: 64, height: 64, borderRadius: 999, background: '#E1F5EE', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto' }}>
              <div style={{ fontSize: 28, fontWeight: 500, color: '#1D9E75' }}>✓</div>
            </div>
            <div style={{ fontSize: 20, fontWeight: 500, marginTop: 16 }}>Đặt gói thành công!</div>
            <div style={{ fontSize: 13, color: '#5F5E5A', marginTop: 8, marginBottom: 24 }}>
              Bác sĩ sẽ xác nhận và liên hệ trong vòng 24 giờ.
            </div>

            <div style={{ background: '#ffffff', border: '0.5px solid #E5E5E3', borderRadius: 10, padding: '14px 16px', textAlign: 'left', marginBottom: 20 }}>
              {[
                ['Gói', selectedFixed ? 'Gói theo dõi chuyên sâu' : 'Gói tự tạo của bạn'],
                ['Bác sĩ', doctorForOrder.name],
                ['Kỳ hạn', selectedFixed ? fixedPkgForOrder?.durationLabel ?? '3 tháng' : `${customConfig.days} ngày`],
                ['Tổng tiền', `${formatVnd(selectedFixed ? fixedOrderTotal : totalCustomPrice)}đ`],
                ['Đặt cọc', `${formatVnd(selectedFixed ? deposit : totalCustomPrice)}đ`],
                ['Mã đơn', 'YS-20260320-0042'],
              ].map(([k, v], idx) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: idx === 0 ? 0 : 10 }}>
                  <div style={{ fontSize: 12, color: '#5F5E5A', fontWeight: 500 }}>{k}</div>
                  <div style={{ fontSize: 13, fontWeight: k === 'Đặt cọc' ? 500 : 400, color: k === 'Đặt cọc' ? '#1D9E75' : '#001f2a', fontFamily: k === 'Mã đơn' ? 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace' : undefined }}>
                    {v}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ background: '#F9F9F8', borderRadius: 10, padding: '14px 16px', marginBottom: 20, textAlign: 'left' }}>
              <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 12 }}>Bước tiếp theo</div>
              {[
                'Bác sĩ xem xét và xác nhận gói trong 24 giờ',
                'Bạn nhận thiết bị theo dõi theo gói (nếu có)',
                'Bắt đầu theo dõi sức khỏe cùng bác sĩ',
              ].map((t, idx) => (
                <div key={idx} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 10 }}>
                  <div style={{ width: 20, height: 20, borderRadius: 999, background: '#1D9E75', color: '#ffffff', fontSize: 11, fontWeight: 500, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    {idx + 1}
                  </div>
                  <div style={{ fontSize: 13, color: '#001f2a' }}>{t}</div>
                </div>
              ))}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                <OutlinedGrayButton full onClick={goDashboard} disabled={false} children="Về trang chủ" />
                <PrimaryButton full onClick={goConfigSmart} disabled={false} children="Xem / chỉnh gói vừa đặt" />
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}


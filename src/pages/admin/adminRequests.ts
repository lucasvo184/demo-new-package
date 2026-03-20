export type AdminStatus = 'Pending' | 'Approved' | 'Rejected';

export type AdminRequest = {
  id: string;
  doctorInitials: string;
  doctorName: string;
  clinicName: string;
  packageName: string;
  tiersCount: number;
  basePriceText: string;
  submittedText: string;
  submittedAgoText: string;
  status: AdminStatus;
  tags: string[];
};

const STORAGE_KEY = 'clinicalArchitect.adminRequests.status.v1';

const baseRequests: AdminRequest[] = [
  {
    id: '1',
    doctorInitials: 'LMT',
    doctorName: 'BS. Lê Mạnh Tường',
    clinicName: 'Clinic Alpha',
    packageName: 'Gói Tim Mạch',
    tiersCount: 4,
    basePriceText: '720k – 3.6Mđ',
    submittedText: '16 Mar 2026',
    submittedAgoText: '3 days ago',
    status: 'Pending',
    tags: ['Tim mạch'],
  },
  {
    id: '2',
    doctorInitials: 'TV',
    doctorName: 'TS. BS. Trần Thị Vân Hạnh',
    clinicName: 'Clinic Harmony',
    packageName: 'Gói Huyết Áp',
    tiersCount: 3,
    basePriceText: '900k – 1.98Mđ',
    submittedText: '15 Mar 2026',
    submittedAgoText: '4 days ago',
    status: 'Pending',
    tags: ['Huyết áp'],
  },
  {
    id: '3',
    doctorInitials: 'NK',
    doctorName: 'BS. Nguyễn Quang Khiên',
    clinicName: 'General Health',
    packageName: 'Gói Tiểu Đường',
    tiersCount: 6,
    basePriceText: '200k – 6.48Mđ',
    submittedText: '14 Mar 2026',
    submittedAgoText: '5 days ago',
    status: 'Approved',
    tags: ['Tiểu đường'],
  },
  {
    id: '4',
    doctorInitials: 'PL',
    doctorName: 'BS. CKI Phạm Linh',
    clinicName: 'Kidney Care',
    packageName: 'Gói Thận Mạn',
    tiersCount: 2,
    basePriceText: '950k – 2.85Mđ',
    submittedText: '13 Mar 2026',
    submittedAgoText: '6 days ago',
    status: 'Rejected',
    tags: ['Thận mạn'],
  },
  {
    id: '5',
    doctorInitials: 'MC',
    doctorName: 'TS. BS. Minh Châu',
    clinicName: 'Wellness Lab',
    packageName: 'Gói Giảm Cân',
    tiersCount: 3,
    basePriceText: '390k – 1.17Mđ',
    submittedText: '12 Mar 2026',
    submittedAgoText: '7 days ago',
    status: 'Pending',
    tags: ['Giảm cân'],
  },
  {
    id: '6',
    doctorInitials: 'AD',
    doctorName: 'Dr. An Dương',
    clinicName: 'Heart Center',
    packageName: 'Gói Tim Mạch (Tier+)',
    tiersCount: 5,
    basePriceText: '1.1M – 2.2Mđ',
    submittedText: '11 Mar 2026',
    submittedAgoText: '8 days ago',
    status: 'Approved',
    tags: ['Tim mạch'],
  },
  {
    id: '7',
    doctorInitials: 'KM',
    doctorName: 'BS. Kiều Minh',
    clinicName: 'Diabetes Care',
    packageName: 'Gói Tiểu Đường (Tier+)',
    tiersCount: 7,
    basePriceText: '250k – 7.2Mđ',
    submittedText: '10 Mar 2026',
    submittedAgoText: '9 days ago',
    status: 'Pending',
    tags: ['Tiểu đường'],
  },
  {
    id: '8',
    doctorInitials: 'HH',
    doctorName: 'BS. Hòa Hưng',
    clinicName: 'Clinic Harmony',
    packageName: 'Gói Huyết Áp (Tier+)',
    tiersCount: 4,
    basePriceText: '820k – 2.9Mđ',
    submittedText: '09 Mar 2026',
    submittedAgoText: '10 days ago',
    status: 'Rejected',
    tags: ['Huyết áp'],
  },
  {
    id: '9',
    doctorInitials: 'LB',
    doctorName: 'BS. Lê Bảo',
    clinicName: 'Kidney Care',
    packageName: 'Gói Thận Mạn (Tier+)',
    tiersCount: 3,
    basePriceText: '870k – 3.1Mđ',
    submittedText: '08 Mar 2026',
    submittedAgoText: '11 days ago',
    status: 'Approved',
    tags: ['Thận mạn'],
  },
  {
    id: '10',
    doctorInitials: 'ST',
    doctorName: 'TS. Sỹ Trường',
    clinicName: 'Wellness Lab',
    packageName: 'Gói Giảm Cân (Tier+)',
    tiersCount: 4,
    basePriceText: '320k – 1.6Mđ',
    submittedText: '07 Mar 2026',
    submittedAgoText: '12 days ago',
    status: 'Pending',
    tags: ['Giảm cân'],
  },
  {
    id: '11',
    doctorInitials: 'NT',
    doctorName: 'BS. Nguyễn Tín',
    clinicName: 'General Health',
    packageName: 'Gói Tiểu Đường (Tier++)',
    tiersCount: 2,
    basePriceText: '210k – 650k',
    submittedText: '06 Mar 2026',
    submittedAgoText: '13 days ago',
    status: 'Approved',
    tags: ['Tiểu đường'],
  },
  {
    id: '12',
    doctorInitials: 'YT',
    doctorName: 'BS. Yến Thư',
    clinicName: 'Heart Center',
    packageName: 'Gói Tim Mạch (Tier++)',
    tiersCount: 6,
    basePriceText: '990k – 4.1Mđ',
    submittedText: '05 Mar 2026',
    submittedAgoText: '14 days ago',
    status: 'Rejected',
    tags: ['Tim mạch'],
  },
];

function loadOverrides(): Record<string, AdminStatus> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, AdminStatus>;
  } catch {
    return {};
  }
}

function persistOverrides(next: Record<string, AdminStatus>) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}

export function getEffectiveRequests(): AdminRequest[] {
  const overrides = loadOverrides();
  return baseRequests.map((r) => {
    const overrideStatus = overrides[r.id];
    return overrideStatus ? { ...r, status: overrideStatus } : r;
  });
}

export function getEffectiveRequestById(id: string | null | undefined): AdminRequest | undefined {
  if (!id) return undefined;
  return getEffectiveRequests().find((r) => r.id === id);
}

export function setRequestStatus(id: string, status: AdminStatus) {
  const overrides = loadOverrides();
  overrides[id] = status;
  persistOverrides(overrides);
}


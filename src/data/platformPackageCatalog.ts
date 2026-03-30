/**
 * Gói theo dõi do YSalus cung cấp — bác sĩ tùy chỉnh trên nền mẫu này.
 * Nguồn: bảng giá & quota tham khảo (tin nhắn, phản hồi, phút gọi, online/offline, tần suất theo dõi).
 */
export type PlatformPackageTemplate = {
  id: string;
  order: number;
  category: string;
  name: string;
  /** Thiết bị kèm gói theo phân bổ YSalus (mảng rỗng = không kèm thiết bị) */
  devicesIncluded: string[];
  durationLabel: string;
  referencePriceVnd: number;
  messagesIncluded: number;
  /** Giá mỗi lượt tăng thêm 1 tin (không áp dụng = null) */
  messageAddonOnePriceVnd: number | null;
  messageUnlimitedPriceVnd: number | null;
  responseTimeLabel: string;
  callMinutesIncluded: number;
  callMinuteAddonPriceVnd: number | null;
  callMinutesUnlimitedPriceVnd: number | null;
  onlineSlotsIncluded: number;
  onlineSlotAddonPriceVnd: number | null;
  offlineSlotsIncluded: number;
  offlineSlotAddonPriceVnd: number | null;
  monitoringPerDayIncluded: number;
  monitoringPerDayAddonPriceVnd: number | null;
  promoNote?: string;
};

/** Thiết bị chuẩn trong catalog — dùng cho UI chọn thiết bị (bác sĩ có thể thêm mục khác). */
export const YSALUS_DEVICE_OPTIONS = [
  'Vòng tay Corsano',
  'Máy đo huyết áp Fora',
  'Fora 6 connect',
  'CGM',
  'Kardia 6L',
  'Diamond Cuff',
] as const;

export const PLATFORM_PACKAGE_CATALOG: PlatformPackageTemplate[] = [
  {
    id: 'pkg-01',
    order: 1,
    category: 'Tim mạch',
    name: 'Tầm soát bệnh tim mạch tiềm ẩn',
    devicesIncluded: ['Vòng tay Corsano'],
    durationLabel: '7 ngày',
    referencePriceVnd: 399_000,
    messagesIncluded: 3,
    messageAddonOnePriceVnd: 50_000,
    messageUnlimitedPriceVnd: 400_000,
    responseTimeLabel: '24 giờ',
    callMinutesIncluded: 5,
    callMinuteAddonPriceVnd: 3_000,
    callMinutesUnlimitedPriceVnd: 200_000,
    onlineSlotsIncluded: 1,
    onlineSlotAddonPriceVnd: 300_000,
    offlineSlotsIncluded: 0,
    offlineSlotAddonPriceVnd: 350_000,
    monitoringPerDayIncluded: 1,
    monitoringPerDayAddonPriceVnd: 350_000,
  },
  {
    id: 'pkg-02',
    order: 2,
    category: 'Tim mạch',
    name: 'Quản lý tăng huyết áp',
    devicesIncluded: ['Vòng tay Corsano', 'Máy đo huyết áp Fora'],
    durationLabel: '7 ngày',
    referencePriceVnd: 499_000,
    messagesIncluded: 3,
    messageAddonOnePriceVnd: 150_000,
    messageUnlimitedPriceVnd: 500_000,
    responseTimeLabel: '12 giờ',
    callMinutesIncluded: 5,
    callMinuteAddonPriceVnd: 3_000,
    callMinutesUnlimitedPriceVnd: 200_000,
    onlineSlotsIncluded: 1,
    onlineSlotAddonPriceVnd: 300_000,
    offlineSlotsIncluded: 0,
    offlineSlotAddonPriceVnd: 350_000,
    monitoringPerDayIncluded: 1,
    monitoringPerDayAddonPriceVnd: 350_000,
  },
  {
    id: 'pkg-03',
    order: 3,
    category: 'Tim mạch',
    name: 'Quản lý tăng huyết áp',
    devicesIncluded: ['Vòng tay Corsano', 'Máy đo huyết áp Fora'],
    durationLabel: '14 ngày',
    referencePriceVnd: 899_000,
    messagesIncluded: 7,
    messageAddonOnePriceVnd: 70_000,
    messageUnlimitedPriceVnd: 1_000_000,
    responseTimeLabel: '24 giờ',
    callMinutesIncluded: 10,
    callMinuteAddonPriceVnd: 3_000,
    callMinutesUnlimitedPriceVnd: 200_000,
    onlineSlotsIncluded: 2,
    onlineSlotAddonPriceVnd: 300_000,
    offlineSlotsIncluded: 0,
    offlineSlotAddonPriceVnd: 350_000,
    monitoringPerDayIncluded: 1,
    monitoringPerDayAddonPriceVnd: 350_000,
  },
  {
    id: 'pkg-04',
    order: 4,
    category: 'Tim mạch',
    name: 'Quản lý tăng huyết áp',
    devicesIncluded: ['Vòng tay Corsano', 'Máy đo huyết áp Fora'],
    durationLabel: '1 tháng',
    referencePriceVnd: 1_799_000,
    messagesIncluded: 14,
    messageAddonOnePriceVnd: 50_000,
    messageUnlimitedPriceVnd: 1_200_000,
    responseTimeLabel: '24 giờ',
    callMinutesIncluded: 20,
    callMinuteAddonPriceVnd: 3_000,
    callMinutesUnlimitedPriceVnd: 200_000,
    onlineSlotsIncluded: 4,
    onlineSlotAddonPriceVnd: 300_000,
    offlineSlotsIncluded: 0,
    offlineSlotAddonPriceVnd: 350_000,
    monitoringPerDayIncluded: 1,
    monitoringPerDayAddonPriceVnd: 350_000,
  },
  {
    id: 'pkg-05',
    order: 5,
    category: 'Tim mạch',
    name: 'Theo dõi tim mạch chuyên sâu',
    devicesIncluded: ['Vòng tay Corsano', 'Máy đo huyết áp Fora', 'Fora 6 connect'],
    durationLabel: '1 tháng',
    referencePriceVnd: 2_999_000,
    messagesIncluded: 30,
    messageAddonOnePriceVnd: null,
    messageUnlimitedPriceVnd: 1_000_000,
    responseTimeLabel: '6 giờ',
    callMinutesIncluded: 20,
    callMinuteAddonPriceVnd: 3_000,
    callMinutesUnlimitedPriceVnd: 200_000,
    onlineSlotsIncluded: 4,
    onlineSlotAddonPriceVnd: 300_000,
    offlineSlotsIncluded: 0,
    offlineSlotAddonPriceVnd: 350_000,
    monitoringPerDayIncluded: 1,
    monitoringPerDayAddonPriceVnd: 350_000,
  },
  {
    id: 'pkg-06',
    order: 6,
    category: 'Nội tiết',
    name: 'Quản lý đường huyết',
    devicesIncluded: ['Fora 6 connect'],
    durationLabel: '7 ngày',
    referencePriceVnd: 499_000,
    messagesIncluded: 3,
    messageAddonOnePriceVnd: 100_000,
    messageUnlimitedPriceVnd: 500_000,
    responseTimeLabel: '12 giờ',
    callMinutesIncluded: 5,
    callMinuteAddonPriceVnd: 3_000,
    callMinutesUnlimitedPriceVnd: 200_000,
    onlineSlotsIncluded: 1,
    onlineSlotAddonPriceVnd: 300_000,
    offlineSlotsIncluded: 0,
    offlineSlotAddonPriceVnd: 350_000,
    monitoringPerDayIncluded: 1,
    monitoringPerDayAddonPriceVnd: 350_000,
  },
  {
    id: 'pkg-07',
    order: 7,
    category: 'Nội tiết',
    name: 'Quản lý đường huyết',
    devicesIncluded: ['Fora 6 connect'],
    durationLabel: '14 ngày',
    referencePriceVnd: 899_000,
    messagesIncluded: 7,
    messageAddonOnePriceVnd: 70_000,
    messageUnlimitedPriceVnd: 1_000_000,
    responseTimeLabel: '24 giờ',
    callMinutesIncluded: 10,
    callMinuteAddonPriceVnd: 3_000,
    callMinutesUnlimitedPriceVnd: 200_000,
    onlineSlotsIncluded: 2,
    onlineSlotAddonPriceVnd: 300_000,
    offlineSlotsIncluded: 0,
    offlineSlotAddonPriceVnd: 350_000,
    monitoringPerDayIncluded: 1,
    monitoringPerDayAddonPriceVnd: 350_000,
  },
  {
    id: 'pkg-08',
    order: 8,
    category: 'Nội tiết',
    name: 'Quản lý đường huyết',
    devicesIncluded: ['Fora 6 connect'],
    durationLabel: '1 tháng',
    referencePriceVnd: 1_799_000,
    messagesIncluded: 14,
    messageAddonOnePriceVnd: 50_000,
    messageUnlimitedPriceVnd: null,
    responseTimeLabel: '24 giờ',
    callMinutesIncluded: 20,
    callMinuteAddonPriceVnd: 3_000,
    callMinutesUnlimitedPriceVnd: 200_000,
    onlineSlotsIncluded: 4,
    onlineSlotAddonPriceVnd: 300_000,
    offlineSlotsIncluded: 0,
    offlineSlotAddonPriceVnd: 350_000,
    monitoringPerDayIncluded: 1,
    monitoringPerDayAddonPriceVnd: 350_000,
  },
  {
    id: 'pkg-09',
    order: 9,
    category: 'Nội tiết',
    name: 'Quản lý đái tháo đường type 1',
    devicesIncluded: ['Fora 6 connect', 'CGM'],
    durationLabel: '14 ngày',
    referencePriceVnd: 1_499_000,
    messagesIncluded: 14,
    messageAddonOnePriceVnd: null,
    messageUnlimitedPriceVnd: 1_000_000,
    responseTimeLabel: '12 giờ',
    callMinutesIncluded: 10,
    callMinuteAddonPriceVnd: 3_000,
    callMinutesUnlimitedPriceVnd: 200_000,
    onlineSlotsIncluded: 2,
    onlineSlotAddonPriceVnd: 300_000,
    offlineSlotsIncluded: 0,
    offlineSlotAddonPriceVnd: 350_000,
    monitoringPerDayIncluded: 1,
    monitoringPerDayAddonPriceVnd: 350_000,
  },
  {
    id: 'pkg-10',
    order: 10,
    category: 'Nội tiết',
    name: 'Quản lý đái tháo đường type 1',
    devicesIncluded: ['Fora 6 connect', 'CGM'],
    durationLabel: '1 tháng',
    referencePriceVnd: 2_899_000,
    messagesIncluded: 30,
    messageAddonOnePriceVnd: null,
    messageUnlimitedPriceVnd: 1_500_000,
    responseTimeLabel: '24 giờ',
    callMinutesIncluded: 20,
    callMinuteAddonPriceVnd: 3_000,
    callMinutesUnlimitedPriceVnd: 200_000,
    onlineSlotsIncluded: 4,
    onlineSlotAddonPriceVnd: 300_000,
    offlineSlotsIncluded: 0,
    offlineSlotAddonPriceVnd: 350_000,
    monitoringPerDayIncluded: 1,
    monitoringPerDayAddonPriceVnd: 350_000,
  },
  {
    id: 'pkg-11',
    order: 11,
    category: 'Các gói bổ sung',
    name: 'Quản lý đái tháo đường thai kỳ',
    devicesIncluded: ['Fora 6 connect', 'CGM'],
    durationLabel: '14 ngày',
    referencePriceVnd: 1_499_000,
    messagesIncluded: 14,
    messageAddonOnePriceVnd: null,
    messageUnlimitedPriceVnd: 1_000_000,
    responseTimeLabel: '12 giờ',
    callMinutesIncluded: 10,
    callMinuteAddonPriceVnd: 3_000,
    callMinutesUnlimitedPriceVnd: 200_000,
    onlineSlotsIncluded: 2,
    onlineSlotAddonPriceVnd: 300_000,
    offlineSlotsIncluded: 0,
    offlineSlotAddonPriceVnd: 350_000,
    monitoringPerDayIncluded: 1,
    monitoringPerDayAddonPriceVnd: 350_000,
  },
  {
    id: 'pkg-12',
    order: 12,
    category: 'Các gói bổ sung',
    name: 'Quản lý đái tháo đường thai kỳ',
    devicesIncluded: ['Fora 6 connect', 'CGM'],
    durationLabel: '1 tháng',
    referencePriceVnd: 2_899_000,
    messagesIncluded: 30,
    messageAddonOnePriceVnd: null,
    messageUnlimitedPriceVnd: 1_500_000,
    responseTimeLabel: '24 giờ',
    callMinutesIncluded: 20,
    callMinuteAddonPriceVnd: 3_000,
    callMinutesUnlimitedPriceVnd: 200_000,
    onlineSlotsIncluded: 4,
    onlineSlotAddonPriceVnd: 300_000,
    offlineSlotsIncluded: 0,
    offlineSlotAddonPriceVnd: 350_000,
    monitoringPerDayIncluded: 1,
    monitoringPerDayAddonPriceVnd: 350_000,
  },
  {
    id: 'pkg-13',
    order: 13,
    category: 'Các gói bổ sung',
    name: 'Tư vấn giảm cân',
    devicesIncluded: [],
    durationLabel: '1 tháng',
    referencePriceVnd: 1_999_000,
    messagesIncluded: 14,
    messageAddonOnePriceVnd: 1_000_000,
    messageUnlimitedPriceVnd: 1_500_000,
    responseTimeLabel: '24 giờ',
    callMinutesIncluded: 20,
    callMinuteAddonPriceVnd: 3_000,
    callMinutesUnlimitedPriceVnd: 200_000,
    onlineSlotsIncluded: 4,
    onlineSlotAddonPriceVnd: 300_000,
    offlineSlotsIncluded: 0,
    offlineSlotAddonPriceVnd: 350_000,
    monitoringPerDayIncluded: 1,
    monitoringPerDayAddonPriceVnd: 350_000,
  },
  {
    id: 'pkg-14',
    order: 14,
    category: 'Các gói bổ sung',
    name: 'Thăm khám offline',
    devicesIncluded: [],
    durationLabel: '1 buổi',
    referencePriceVnd: 300_000,
    messagesIncluded: 0,
    messageAddonOnePriceVnd: null,
    messageUnlimitedPriceVnd: null,
    responseTimeLabel: '—',
    callMinutesIncluded: 0,
    callMinuteAddonPriceVnd: null,
    callMinutesUnlimitedPriceVnd: null,
    onlineSlotsIncluded: 0,
    onlineSlotAddonPriceVnd: null,
    offlineSlotsIncluded: 1,
    offlineSlotAddonPriceVnd: null,
    monitoringPerDayIncluded: 0,
    monitoringPerDayAddonPriceVnd: null,
  },
  {
    id: 'pkg-15',
    order: 15,
    category: 'Các gói bổ sung',
    name: 'Tư vấn lối sống tốt cho sức khỏe tim mạch',
    devicesIncluded: [],
    durationLabel: '7 ngày',
    referencePriceVnd: 499_000,
    messagesIncluded: 3,
    messageAddonOnePriceVnd: null,
    messageUnlimitedPriceVnd: 300_000,
    responseTimeLabel: '24 giờ',
    callMinutesIncluded: 5,
    callMinuteAddonPriceVnd: 3_000,
    callMinutesUnlimitedPriceVnd: 200_000,
    onlineSlotsIncluded: 1,
    onlineSlotAddonPriceVnd: 300_000,
    offlineSlotsIncluded: 0,
    offlineSlotAddonPriceVnd: 350_000,
    monitoringPerDayIncluded: 1,
    monitoringPerDayAddonPriceVnd: 350_000,
  },
  {
    id: 'pkg-16',
    order: 16,
    category: 'Các gói bổ sung',
    name: 'Tư vấn lối sống tốt cho bệnh nhân đái tháo đường',
    devicesIncluded: [],
    durationLabel: '7 ngày',
    referencePriceVnd: 499_000,
    messagesIncluded: 3,
    messageAddonOnePriceVnd: null,
    messageUnlimitedPriceVnd: 300_000,
    responseTimeLabel: '24 giờ',
    callMinutesIncluded: 5,
    callMinuteAddonPriceVnd: 3_000,
    callMinutesUnlimitedPriceVnd: 200_000,
    onlineSlotsIncluded: 1,
    onlineSlotAddonPriceVnd: 300_000,
    offlineSlotsIncluded: 0,
    offlineSlotAddonPriceVnd: 350_000,
    monitoringPerDayIncluded: 1,
    monitoringPerDayAddonPriceVnd: 350_000,
  },
];

const byId: Record<string, PlatformPackageTemplate> = Object.fromEntries(
  PLATFORM_PACKAGE_CATALOG.map((p) => [p.id, p]),
);

export function getPlatformPackageById(id: string): PlatformPackageTemplate | undefined {
  return byId[id];
}

export function devicesSummaryLabel(devices: string[]): string {
  if (devices.length === 0) return 'Không kèm thiết bị';
  return devices.join(' · ');
}

export function formatVndText(vnd: number): string {
  return `${vnd.toLocaleString('vi-VN')}đ`;
}

/** Giá add-on khi BN tự cộng thêm (lấy theo gói; fallback chuẩn bảng) */
export function addonUnitPricesFromTemplate(t: PlatformPackageTemplate | undefined): {
  minute: number;
  online: number;
  offline: number;
} {
  return {
    minute: t?.callMinuteAddonPriceVnd ?? 3_000,
    online: t?.onlineSlotAddonPriceVnd ?? 300_000,
    offline: t?.offlineSlotAddonPriceVnd ?? 350_000,
  };
}

export function conditionsFromTemplate(t: PlatformPackageTemplate): string[] {
  const c = t.category;
  if (c === 'Tim mạch') return ['Tim mạch', 'Huyết áp'];
  if (c === 'Nội tiết') return ['Tiểu đường', 'Nội tiết'];
  if (t.name.includes('Thai')) return ['Thai kỳ', 'Tiểu đường'];
  if (t.name.includes('giảm cân')) return ['Giảm cân'];
  if (t.name.includes('offline')) return ['Nội tổng quát'];
  if (t.name.includes('tim mạch')) return ['Tim mạch'];
  if (t.name.includes('đái tháo đường')) return ['Tiểu đường'];
  return ['Nội tổng quát'];
}

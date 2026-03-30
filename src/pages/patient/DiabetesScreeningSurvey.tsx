import { useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import {
  PATIENT_SURVEY_RECOMMENDED_CATALOG_IDS_KEY,
  recommendedCatalogIdsFromSurvey,
  type SurveyRecBranch,
} from './surveyRecommendationCatalog';

type Props = {
  goDashboard: () => void;
  goBrowse: () => void;
  goConfigSmart: () => void;
};

function PrimaryBtn(props: { children: string; onClick?: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      disabled={props.disabled}
      onClick={props.onClick}
      className={[
        'bg-[#1D9E75] text-white rounded-[8px] text-[13px] font-medium px-[18px] py-[9px] h-[44px] transition-colors',
        'hover:bg-[#0F6E56]',
        props.disabled ? 'opacity-40 cursor-not-allowed' : '',
      ].join(' ')}
    >
      {props.children}
    </button>
  );
}

function OutlineBtn(props: { children: string; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={props.onClick}
      className="border-[0.5px] border-[#1D9E75] text-[#1D9E75] bg-white rounded-[8px] text-[13px] font-medium px-[18px] py-[9px] h-[44px] hover:bg-[#E1F5EE]"
    >
      {props.children}
    </button>
  );
}

function choiceBtnStyle(selected: boolean): CSSProperties {
  return {
    padding: '11px 14px',
    borderRadius: 8,
    border: selected ? '1px solid #1D9E75' : '0.5px solid #E5E5E3',
    background: selected ? '#E1F5EE' : '#ffffff',
    color: selected ? '#085041' : '#001f2a',
    textAlign: 'left' as const,
    fontSize: 13,
    fontWeight: 500,
    cursor: 'pointer',
  };
}

function bmiFromCmKg(heightCm: number, weightKg: number): number | null {
  if (heightCm <= 0 || weightKg <= 0) return null;
  const m = heightCm / 100;
  return weightKg / (m * m);
}

type FindriscRiskBand = 'low' | 'slight' | 'medium' | 'high' | 'very_high';

function modAsianFindriscScore(input: {
  ageBucket: 'lt45' | '45_54' | '55_64' | 'ge65';
  bmi: number | null;
  waistCm: number;
  sex: 'male' | 'female';
  activity30min: boolean;
  vegDaily: boolean;
  onHypertensionTx: boolean;
  historyHyperglycemia: boolean;
  familyHistory: 'none' | 'deg2' | 'deg1';
}): { score: number; bmiBucket: 'lt23' | '23_27' | 'ge275' | 'unknown'; waistPoints: number } {
  let score = 0;
  const ageMap = { lt45: 0, '45_54': 2, '55_64': 3, ge65: 4 } as const;
  score += ageMap[input.ageBucket];

  let bmiBucket: 'lt23' | '23_27' | 'ge275' | 'unknown' = 'unknown';
  if (input.bmi != null && Number.isFinite(input.bmi)) {
    if (input.bmi < 23) bmiBucket = 'lt23';
    else if (input.bmi < 27.5) bmiBucket = '23_27';
    else bmiBucket = 'ge275';
  }
  if (bmiBucket === 'lt23') score += 0;
  else if (bmiBucket === '23_27') score += 1;
  else if (bmiBucket === 'ge275') score += 3;

  let waistPoints = 0;
  if (input.sex === 'male') {
    if (input.waistCm < 90) waistPoints = 0;
    else if (input.waistCm < 100) waistPoints = 3;
    else waistPoints = 4;
  } else {
    if (input.waistCm < 80) waistPoints = 0;
    else if (input.waistCm < 90) waistPoints = 3;
    else waistPoints = 4;
  }
  score += waistPoints;

  score += input.activity30min ? 0 : 2;
  score += input.vegDaily ? 0 : 1;
  score += input.onHypertensionTx ? 2 : 0;
  score += input.historyHyperglycemia ? 5 : 0;
  const fh = { none: 0, deg2: 3, deg1: 5 } as const;
  score += fh[input.familyHistory];

  return { score: Math.min(26, score), bmiBucket, waistPoints };
}

function findriscBand(score: number): FindriscRiskBand {
  if (score < 7) return 'low';
  if (score <= 11) return 'slight';
  if (score <= 14) return 'medium';
  if (score <= 20) return 'high';
  return 'very_high';
}

const COMPLICATION_IDS = [
  { id: 'retinopathy', label: 'Bệnh võng mạc do đái tháo đường' },
  { id: 'stroke', label: 'Bệnh mạch máu não' },
  { id: 'cad', label: 'Bệnh mạch vành' },
  { id: 'nephropathy', label: 'Bệnh thận mạn' },
  { id: 'pad', label: 'Bệnh động mạch ngoại biên chi dưới' },
  { id: 'neuropathy', label: 'Bệnh thần kinh ngoại biên do đái tháo đường' },
] as const;

const PREG_RISK_EXTRA = [
  { id: 'fam', label: 'Người thân bậc một mắc đái tháo đường (cha, mẹ, con ruột, …)' },
  { id: 'ethnic', label: 'Thuộc nhóm chủng tộc nguy cơ cao (theo hướng dẫn chuyên môn)' },
  { id: 'age35', label: 'Tuổi ≥ 35' },
  { id: 'gdm_hist', label: 'Tiền căn đái tháo đường thai kỳ' },
  { id: 'predm', label: 'Tiền căn HbA1c ≥ 5,7%, rối loạn dung nạp glucose hoặc rối loạn đường huyết đói' },
  { id: 'cvd', label: 'Tiền căn bệnh tim mạch' },
  { id: 'htn', label: 'Tăng huyết áp (≥ 140/90 mmHg) hoặc đang dùng thuốc hạ huyết áp' },
  { id: 'dyslip', label: 'Rối loạn lipid máu' },
  { id: 'pcos', label: 'Hội chứng buồng trứng đa nang' },
  { id: 'inactive', label: 'Ít hoạt động thể lực' },
  { id: 'insulin_res', label: 'Tình trạng kháng insulin (béo phì nặng, dấu gai đen)' },
] as const;

type Phase =
  | 'diagnosis'
  | 'dm_type'
  | 'diagnosed_score'
  | 'diagnosed_final'
  | 'pregnant_gate'
  | 'findrisc'
  | 'np_result'
  | 'np_labs'
  | 'preg_ga'
  | 'preg_risk24'
  | 'preg_tests'
  | 'postpartum';

export default function DiabetesScreeningSurvey(props: Props) {
  const [phase, setPhase] = useState<Phase>('diagnosis');
  const [hasDiagnosis, setHasDiagnosis] = useState<boolean | null>(null);
  const [dmType, setDmType] = useState<'type1' | 'type2' | 'gestational' | null>(null);
  const [durGe5, setDurGe5] = useState<boolean | null>(null);
  const [hba1cHigh, setHba1cHigh] = useState<boolean | null>(null);
  const [complications, setComplications] = useState<Set<string>>(() => new Set());
  const [pkgChoice, setPkgChoice] = useState<'type1' | 'type2' | 'gestational' | null>(null);
  const [comorbHtn, setComorbHtn] = useState(false);
  const [comorbLipid, setComorbLipid] = useState(false);
  const [comorbArr, setComorbArr] = useState(false);

  const [isPregnant, setIsPregnant] = useState<boolean | null>(null);

  const [sex, setSex] = useState<'male' | 'female'>('female');
  const [ageBucket, setAgeBucket] = useState<'lt45' | '45_54' | '55_64' | 'ge65'>('lt45');
  const [heightCm, setHeightCm] = useState(160);
  const [weightKg, setWeightKg] = useState(60);
  const [waistCm, setWaistCm] = useState(80);
  const [activity30, setActivity30] = useState<boolean | null>(null);
  const [vegDaily, setVegDaily] = useState<boolean | null>(null);
  const [onHtnTx, setOnHtnTx] = useState<boolean | null>(null);
  const [histHg, setHistHg] = useState<boolean | null>(null);
  const [famHx, setFamHx] = useState<'none' | 'deg2' | 'deg1' | null>(null);

  const [pregGa, setPregGa] = useState<'lt24' | '24_28' | 'gt28' | 'postpartum' | null>(null);
  const [bmiPreg, setBmiPreg] = useState(23);
  const [pregExtra, setPregExtra] = useState<Set<string>>(() => new Set());
  const [pregLab, setPregLab] = useState<'dm' | 'igt' | 'normal' | null>(null);
  const [ppLab, setPpLab] = useState<'dm' | 'predm' | 'normal' | null>(null);

  const [npLab, setNpLab] = useState<'dm' | 'predm' | 'normal' | null>(null);
  const [npSkipLabs, setNpSkipLabs] = useState(false);

  const bmi = useMemo(() => bmiFromCmKg(heightCm, weightKg), [heightCm, weightKg]);
  const findrisc = useMemo(() => {
    if (activity30 === null || vegDaily === null || onHtnTx === null || histHg === null || famHx === null) {
      return null;
    }
    return modAsianFindriscScore({
      ageBucket,
      bmi,
      waistCm,
      sex,
      activity30min: activity30,
      vegDaily,
      onHypertensionTx: onHtnTx,
      historyHyperglycemia: histHg,
      familyHistory: famHx,
    });
  }, [ageBucket, activity30, bmi, famHx, histHg, onHtnTx, sex, vegDaily, waistCm]);

  const riskBand = findrisc ? findriscBand(findrisc.score) : null;

  const diagScore = useMemo(() => {
    if (durGe5 === null || hba1cHigh === null) return null;
    let s = 0;
    if (durGe5) s += 1;
    if (hba1cHigh) s += 1;
    if (complications.size > 0) s += 1;
    return s;
  }, [complications.size, durGe5, hba1cHigh]);

  const toggleComp = (id: string) => {
    setComplications((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const togglePreg = (id: string) => {
    setPregExtra((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const resetFlow = () => {
    setPhase('diagnosis');
    setHasDiagnosis(null);
    setDmType(null);
    setDurGe5(null);
    setHba1cHigh(null);
    setComplications(new Set());
    setPkgChoice(null);
    setComorbHtn(false);
    setComorbLipid(false);
    setComorbArr(false);
    setIsPregnant(null);
    setActivity30(null);
    setVegDaily(null);
    setOnHtnTx(null);
    setHistHg(null);
    setFamHx(null);
    setPregGa(null);
    setPregExtra(new Set());
    setPregLab(null);
    setPpLab(null);
    setNpLab(null);
    setNpSkipLabs(false);
  };

  const finishSurveyAndBrowse = (snapshot: SurveyRecBranch) => {
    const ids = recommendedCatalogIdsFromSurvey(snapshot);
    try {
      sessionStorage.setItem(PATIENT_SURVEY_RECOMMENDED_CATALOG_IDS_KEY, JSON.stringify(ids));
    } catch {
      /* ignore */
    }
    props.goBrowse();
  };

  const stepHint = useMemo(() => {
    const map: Record<Phase, string> = {
      diagnosis: 'Bước 1 — Phân nhánh chẩn đoán',
      dm_type: 'Bước 2 — Loại đái tháo đường',
      diagnosed_score: 'Bước 3 — Điểm theo dõi (đã chẩn đoán)',
      diagnosed_final: 'Bước 4 — Gói đề xuất',
      pregnant_gate: 'Bước 2 — Thai kỳ',
      findrisc: 'Bước 3 — ModAsian FINDRISC',
      np_result: 'Bước 4 — Phân tầng nguy cơ',
      np_labs: 'Bước 5 — Kết quả xét nghiệm (tùy chọn)',
      preg_ga: 'Bước 3 — Tuổi thai / giai đoạn',
      preg_risk24: 'Bước 4 — Yếu tố nguy cơ (< 24 tuần)',
      preg_tests: 'Bước 5 — Phân loại theo xét nghiệm',
      postpartum: 'Sau sinh (4–12 tuần)',
    };
    return map[phase];
  }, [phase]);

  const progressPct = useMemo(() => {
    const p: Record<Phase, number> = {
      diagnosis: 12,
      dm_type: 28,
      diagnosed_score: 44,
      diagnosed_final: 100,
      pregnant_gate: 28,
      findrisc: 50,
      np_result: 72,
      np_labs: 100,
      preg_ga: 40,
      preg_risk24: 60,
      preg_tests: 100,
      postpartum: 100,
    };
    return p[phase];
  }, [phase]);

  const riskBandLabelVi = (b: FindriscRiskBand) => {
    const m: Record<FindriscRiskBand, string> = {
      low: 'Thấp (< 7 điểm)',
      slight: 'Hơi tăng (7–11 điểm)',
      medium: 'Trung bình (12–14 điểm)',
      high: 'Cao (15–20 điểm)',
      very_high: 'Rất cao (> 20 điểm)',
    };
    return m[b];
  };

  const riskBandAdvice = (b: FindriscRiskBand): string[] => {
    switch (b) {
      case 'low':
        return [
          'Nguy cơ khoảng 1% phát triển ĐTĐ trong 10 năm.',
          'Chưa cần xét nghiệm đường huyết thường quy.',
          'Tư vấn duy trì lối sống lành mạnh — gợi ý: Gói tư vấn lối sống.',
          'Đánh giá lại sau 2–3 năm (hoặc sớm hơn nếu có yếu tố nguy cơ mới).',
        ];
      case 'slight':
        return [
          'Nguy cơ khoảng 4%.',
          'Cân nhắc xét nghiệm đường huyết nếu có thêm một trong các yếu tố: BMI ≥ 23, tăng huyết áp, rối loạn lipid, tiền sử gia đình ĐTĐ.',
          'Can thiệp lối sống; gợi ý: Gói tư vấn lối sống.',
        ];
      case 'medium':
        return [
          'Nguy cơ khoảng 16–17%.',
          'Chỉ định xét nghiệm: HbA1c hoặc glucose máu lúc đói (FPG); cân nhắc OGTT nếu nghi ngờ cao.',
          'Đánh giá thêm huyết áp và lipid.',
        ];
      case 'high':
        return [
          'Nguy cơ khoảng 33%.',
          'Xét nghiệm đầy đủ ngay: HbA1c và FPG; OGTT nếu kết quả chưa rõ ràng.',
          'Nếu kết quả bình thường: đề xuất theo dõi 6–12 tháng/lần và quản lý toàn diện yếu tố tim mạch (nếu có).',
        ];
      case 'very_high':
        return [
          'Nguy cơ khoảng 50%.',
          'Xét nghiệm ngay và đầy đủ: HbA1c, FPG, OGTT (nếu cần).',
          'Nếu kết quả bình thường: theo dõi sát mỗi 3–6 tháng; gợi ý thêm gói tư vấn lối sống.',
        ];
    }
  };

  const npSuggestedPackages = (): string[] => {
    const out: string[] = [];
    if (!riskBand) return out;
    if (riskBand === 'low') out.push('Gói tư vấn lối sống');
    if (riskBand === 'slight') out.push('Gói tư vấn lối sống');
    if (riskBand === 'medium' || riskBand === 'high' || riskBand === 'very_high') {
      out.push('Theo khuyến cáo: xét nghiệm HbA1c / FPG (và OGTT khi cần)');
    }
    if (onHtnTx) out.push('Có điều trị tăng huyết áp — cân nhắc: Gói quản lý huyết áp');
    return out;
  };

  const renderBottomNav = (extra?: ReactNode) => (
    <div
      style={{
        borderTop: '0.5px solid #E5E5E3',
        paddingTop: 16,
        marginTop: 28,
        display: 'flex',
        flexWrap: 'wrap',
        gap: 12,
        justifyContent: 'space-between',
        alignItems: 'center',
      }}
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
        <button
          type="button"
          onClick={props.goDashboard}
          style={{ border: 'none', background: 'transparent', color: '#5F5E5A', fontSize: 13, fontWeight: 500, cursor: 'pointer' }}
        >
          Trang chủ
        </button>
        <button
          type="button"
          onClick={props.goBrowse}
          style={{ border: 'none', background: 'transparent', color: '#5F5E5A', fontSize: 13, fontWeight: 500, cursor: 'pointer' }}
        >
          ← Chọn bác sĩ
        </button>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
        {extra}
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            props.goConfigSmart();
          }}
          style={{ color: '#5F5E5A', fontSize: 12, textDecoration: 'underline', fontWeight: 500 }}
        >
          Bỏ qua khảo sát
        </a>
      </div>
    </div>
  );

  return (
    <div style={{ maxWidth: 640, margin: '0 auto', padding: 24 }}>
      <div style={{ height: 3, background: '#E5E5E3', borderRadius: 999, overflow: 'hidden' }}>
        <div style={{ width: `${progressPct}%`, height: 3, background: '#1D9E75', transition: 'width 0.2s' }} />
      </div>
      <div style={{ textAlign: 'center', fontSize: 12, color: '#5F5E5A', marginTop: 8, marginBottom: 20 }}>{stepHint}</div>

      <div style={{ fontSize: 18, fontWeight: 500, marginBottom: 8, color: '#001f2a' }}>Tầm soát đái tháo đường</div>
      <div style={{ fontSize: 13, color: '#5F5E5A', marginBottom: 24 }}>
        Luồng khảo sát theo hướng dẫn chuyên môn (ModAsian FINDRISC, phân nhánh đã/chưa chẩn đoán, thai kỳ).
      </div>

      {phase === 'diagnosis' ? (
        <>
          <div style={{ marginBottom: 10, fontSize: 14, fontWeight: 500 }}>Anh/chị đã được chẩn đoán đái tháo đường chưa?</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {(
              [
                [true, 'Có, đã có chẩn đoán'],
                [false, 'Chưa có chẩn đoán'],
              ] as const
            ).map(([v, label]) => (
              <button
                key={String(v)}
                type="button"
                style={choiceBtnStyle(hasDiagnosis === v)}
                onClick={() => setHasDiagnosis(v)}
              >
                {label}
              </button>
            ))}
          </div>
          {renderBottomNav(
            <PrimaryBtn
              disabled={hasDiagnosis === null}
              onClick={() => {
                if (hasDiagnosis) setPhase('dm_type');
                else setPhase('pregnant_gate');
              }}
              children="Tiếp theo →"
            />,
          )}
        </>
      ) : null}

      {phase === 'dm_type' ? (
        <>
          <div style={{ marginBottom: 10, fontSize: 14, fontWeight: 500 }}>Loại đái tháo đường đã được chẩn đoán?</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {(
              [
                ['type1', 'Đái tháo đường type 1'],
                ['type2', 'Đái tháo đường type 2'],
                ['gestational', 'Đái tháo đường thai kỳ'],
              ] as const
            ).map(([v, label]) => (
              <button key={v} type="button" style={choiceBtnStyle(dmType === v)} onClick={() => setDmType(v)}>
                {label}
              </button>
            ))}
          </div>
          {renderBottomNav(
            <>
              <OutlineBtn children="← Quay lại" onClick={() => setPhase('diagnosis')} />
              <PrimaryBtn disabled={!dmType} onClick={() => setPhase('diagnosed_score')} children="Tiếp theo →" />
            </>,
          )}
        </>
      ) : null}

      {phase === 'diagnosed_score' ? (
        <>
          <div style={{ marginBottom: 16, fontSize: 14, fontWeight: 500 }}>A. Bệnh nhân đã có chẩn đoán — tính điểm theo dõi</div>
          <div style={{ marginBottom: 8, fontSize: 13, fontWeight: 500 }}>1. Thời gian mắc đái tháo đường</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
            <button type="button" style={choiceBtnStyle(durGe5 === false)} onClick={() => setDurGe5(false)}>
              &lt; 5 năm (0 điểm)
            </button>
            <button type="button" style={choiceBtnStyle(durGe5 === true)} onClick={() => setDurGe5(true)}>
              ≥ 5 năm (1 điểm)
            </button>
          </div>
          <div style={{ marginBottom: 8, fontSize: 13, fontWeight: 500 }}>2. HbA1c gần nhất</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
            <button type="button" style={choiceBtnStyle(hba1cHigh === false)} onClick={() => setHba1cHigh(false)}>
              6,5% – 9% (0 điểm)
            </button>
            <button type="button" style={choiceBtnStyle(hba1cHigh === true)} onClick={() => setHba1cHigh(true)}>
              &gt; 9% (1 điểm)
            </button>
          </div>
          <div style={{ marginBottom: 8, fontSize: 13, fontWeight: 500 }}>3. Đã có biến chứng do đái tháo đường? (chọn tất cả phù hợp)</div>
          <div style={{ fontSize: 12, color: '#5F5E5A', marginBottom: 8 }}>Có ít nhất một biến chứng: +1 điểm (tối đa 1 điểm cho mục này).</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <button type="button" style={choiceBtnStyle(complications.size === 0)} onClick={() => setComplications(new Set())}>
              Chưa có biến chứng (0 điểm)
            </button>
            {COMPLICATION_IDS.map((c) => (
              <label
                key={c.id}
                style={{
                  display: 'flex',
                  gap: 10,
                  alignItems: 'flex-start',
                  fontSize: 13,
                  cursor: 'pointer',
                  padding: '8px 10px',
                  border: '0.5px solid #E5E5E3',
                  borderRadius: 8,
                }}
              >
                <input
                  type="checkbox"
                  checked={complications.has(c.id)}
                  onChange={() => {
                    toggleComp(c.id);
                  }}
                />
                <span>{c.label} (+1 điểm)</span>
              </label>
            ))}
          </div>
          {renderBottomNav(
            <>
              <OutlineBtn children="← Quay lại" onClick={() => setPhase('dm_type')} />
              <PrimaryBtn
                disabled={durGe5 === null || hba1cHigh === null}
                onClick={() => {
                  if (dmType) setPkgChoice(dmType);
                  setPhase('diagnosed_final');
                }}
                children="Xem kết quả →"
              />
            </>,
          )}
        </>
      ) : null}

      {phase === 'diagnosed_final' && diagScore !== null ? (
        <>
          <div style={{ marginBottom: 12, fontSize: 14, fontWeight: 500 }}>Tổng điểm: {diagScore}</div>
          <div
            style={{
              background: '#F9F9F8',
              borderRadius: 10,
              padding: 14,
              marginBottom: 20,
              fontSize: 13,
            }}
          >
            <div style={{ fontWeight: 500, marginBottom: 8 }}>Tần suất theo dõi gợi ý</div>
            {diagScore === 0 ? (
              <ul style={{ margin: 0, paddingLeft: 18, color: '#001f2a' }}>
                <li>Tái khám mỗi 1 tháng</li>
                <li>0 buổi tư vấn online / tháng</li>
              </ul>
            ) : diagScore === 1 ? (
              <ul style={{ margin: 0, paddingLeft: 18, color: '#001f2a' }}>
                <li>Tái khám mỗi 2 tháng</li>
                <li>1 buổi tư vấn online / tháng</li>
              </ul>
            ) : (
              <ul style={{ margin: 0, paddingLeft: 18, color: '#001f2a' }}>
                <li>Tái khám mỗi 3 tháng</li>
                <li>2 buổi tư vấn online / tháng</li>
              </ul>
            )}
          </div>
          <div style={{ marginBottom: 8, fontSize: 14, fontWeight: 500 }}>Chọn gói quản lý phù hợp</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
            {(
              [
                ['type1', 'Gói quản lý đái tháo đường type 1'],
                ['type2', 'Gói quản lý đường huyết (type 2)'],
                ['gestational', 'Gói quản lý đái tháo đường thai kỳ'],
              ] as const
            ).map(([v, label]) => (
              <button key={v} type="button" style={choiceBtnStyle(pkgChoice === v)} onClick={() => setPkgChoice(v)}>
                {label}
              </button>
            ))}
          </div>
          <div style={{ marginBottom: 8, fontSize: 14, fontWeight: 500 }}>Bệnh đồng mắc khác?</div>
          <label style={{ display: 'flex', gap: 8, marginBottom: 8, fontSize: 13, cursor: 'pointer' }}>
            <input type="checkbox" checked={comorbHtn} onChange={(e) => setComorbHtn(e.target.checked)} />
            Tăng huyết áp → đề xuất thêm gói quản lý huyết áp
          </label>
          <label style={{ display: 'flex', gap: 8, marginBottom: 8, fontSize: 13, cursor: 'pointer' }}>
            <input type="checkbox" checked={comorbLipid} onChange={(e) => setComorbLipid(e.target.checked)} />
            Rối loạn lipid máu (ghi nhận; không bắt buộc thêm gói theo tài liệu)
          </label>
          <label style={{ display: 'flex', gap: 8, marginBottom: 16, fontSize: 13, cursor: 'pointer' }}>
            <input type="checkbox" checked={comorbArr} onChange={(e) => setComorbArr(e.target.checked)} />
            Rối loạn nhịp → đề xuất gói theo dõi tim mạch chuyên sâu
          </label>
          {(comorbHtn || comorbArr) && (
            <div style={{ background: '#E1F5EE', borderRadius: 8, padding: 12, fontSize: 13, color: '#085041', marginBottom: 16 }}>
              {comorbHtn ? <div>• Gợi ý: Gói quản lý huyết áp</div> : null}
              {comorbArr ? <div>• Gợi ý: Gói theo dõi tim mạch chuyên sâu</div> : null}
            </div>
          )}
          {renderBottomNav(
            <>
              <OutlineBtn children="← Quay lại" onClick={() => setPhase('diagnosed_score')} />
              <OutlineBtn children="Làm lại" onClick={resetFlow} />
              <OutlineBtn children="Tùy chỉnh gói ngay" onClick={() => props.goConfigSmart()} />
              <PrimaryBtn
                disabled={!pkgChoice}
                onClick={() => {
                  if (!pkgChoice) return;
                  finishSurveyAndBrowse({
                    branch: 'diagnosed',
                    pkgChoice,
                    comorbHtn,
                    comorbArr,
                  });
                }}
                children="Chọn bác sĩ & gói →"
              />
            </>,
          )}
        </>
      ) : null}

      {phase === 'pregnant_gate' ? (
        <>
          <div style={{ marginBottom: 10, fontSize: 14, fontWeight: 500 }}>B. Chưa có chẩn đoán — Anh/chị có đang mang thai không?</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <button type="button" style={choiceBtnStyle(isPregnant === false)} onClick={() => setIsPregnant(false)}>
              Không mang thai
            </button>
            <button type="button" style={choiceBtnStyle(isPregnant === true)} onClick={() => setIsPregnant(true)}>
              Đang mang thai
            </button>
          </div>
          {renderBottomNav(
            <>
              <OutlineBtn children="← Quay lại" onClick={() => setPhase('diagnosis')} />
              <PrimaryBtn
                disabled={isPregnant === null}
                onClick={() => {
                  if (isPregnant) setPhase('preg_ga');
                  else setPhase('findrisc');
                }}
                children="Tiếp theo →"
              />
            </>,
          )}
        </>
      ) : null}

      {phase === 'findrisc' ? (
        <>
          <div style={{ marginBottom: 8, fontSize: 14, fontWeight: 500 }}>ModAsian FINDRISC (tối đa 26 điểm)</div>
          <div style={{ fontSize: 12, color: '#5F5E5A', marginBottom: 16 }}>
            Đánh giá nguy cơ đái tháo đường trong 10 năm (chuẩn châu Á — vòng eo, BMI).
          </div>
          <div style={{ marginBottom: 8, fontSize: 13, fontWeight: 500 }}>Giới tính (vòng eo)</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
            <button type="button" style={choiceBtnStyle(sex === 'female')} onClick={() => setSex('female')}>
              Nữ
            </button>
            <button type="button" style={choiceBtnStyle(sex === 'male')} onClick={() => setSex('male')}>
              Nam
            </button>
          </div>
          <div style={{ marginBottom: 8, fontSize: 13, fontWeight: 500 }}>1. Tuổi</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 16 }}>
            {(
              [
                ['lt45', '< 45 tuổi (0)'],
                ['45_54', '45–54 (2)'],
                ['55_64', '55–64 (3)'],
                ['ge65', '≥ 65 (4)'],
              ] as const
            ).map(([v, label]) => (
              <button key={v} type="button" style={choiceBtnStyle(ageBucket === v)} onClick={() => setAgeBucket(v)}>
                {label}
              </button>
            ))}
          </div>
          <div style={{ marginBottom: 8, fontSize: 13, fontWeight: 500 }}>Chiều cao / cân nặng / vòng eo</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, marginBottom: 8 }}>
            <div>
              <div style={{ fontSize: 12, color: '#5F5E5A', marginBottom: 4 }}>cm</div>
              <input
                type="number"
                value={heightCm}
                onChange={(e) => setHeightCm(Number(e.target.value))}
                style={{ width: '100%', height: 40, border: '0.5px solid #D1D1CF', borderRadius: 8, paddingLeft: 10 }}
              />
            </div>
            <div>
              <div style={{ fontSize: 12, color: '#5F5E5A', marginBottom: 4 }}>kg</div>
              <input
                type="number"
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value))}
                style={{ width: '100%', height: 40, border: '0.5px solid #D1D1CF', borderRadius: 8, paddingLeft: 10 }}
              />
            </div>
            <div>
              <div style={{ fontSize: 12, color: '#5F5E5A', marginBottom: 4 }}>Vòng eo (cm)</div>
              <input
                type="number"
                value={waistCm}
                onChange={(e) => setWaistCm(Number(e.target.value))}
                style={{ width: '100%', height: 40, border: '0.5px solid #D1D1CF', borderRadius: 8, paddingLeft: 10 }}
              />
            </div>
          </div>
          {bmi != null ? (
            <div style={{ fontSize: 12, color: '#0F6E56', marginBottom: 16 }}>BMI tính được: {bmi.toFixed(1)} kg/m²</div>
          ) : (
            <div style={{ fontSize: 12, color: '#5F5E5A', marginBottom: 16 }}>Nhập chiều cao và cân nặng để tính BMI.</div>
          )}
          <div style={{ marginBottom: 8, fontSize: 13, fontWeight: 500 }}>4. Hoạt động thể lực ≥ 30 phút/ngày?</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
            <button type="button" style={choiceBtnStyle(activity30 === true)} onClick={() => setActivity30(true)}>
              Có (0)
            </button>
            <button type="button" style={choiceBtnStyle(activity30 === false)} onClick={() => setActivity30(false)}>
              Không (2)
            </button>
          </div>
          <div style={{ marginBottom: 8, fontSize: 13, fontWeight: 500 }}>5. Ăn rau/trái cây hàng ngày?</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
            <button type="button" style={choiceBtnStyle(vegDaily === true)} onClick={() => setVegDaily(true)}>
              Có (0)
            </button>
            <button type="button" style={choiceBtnStyle(vegDaily === false)} onClick={() => setVegDaily(false)}>
              Không (1)
            </button>
          </div>
          <div style={{ marginBottom: 8, fontSize: 13, fontWeight: 500 }}>6. Đang điều trị tăng huyết áp?</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
            <button type="button" style={choiceBtnStyle(onHtnTx === false)} onClick={() => setOnHtnTx(false)}>
              Không (0)
            </button>
            <button type="button" style={choiceBtnStyle(onHtnTx === true)} onClick={() => setOnHtnTx(true)}>
              Có (2)
            </button>
          </div>
          <div style={{ marginBottom: 8, fontSize: 13, fontWeight: 500 }}>
            7. Tiền sử tăng đường huyết (tiền ĐTĐ, ĐTĐ thai kỳ, từng phát hiện tăng đường huyết)?
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
            <button type="button" style={choiceBtnStyle(histHg === false)} onClick={() => setHistHg(false)}>
              Không (0)
            </button>
            <button type="button" style={choiceBtnStyle(histHg === true)} onClick={() => setHistHg(true)}>
              Có (5)
            </button>
          </div>
          <div style={{ marginBottom: 8, fontSize: 13, fontWeight: 500 }}>8. Tiền sử gia đình mắc đái tháo đường</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
            {(
              [
                ['none', 'Không (0)'],
                ['deg2', 'Người thân bậc hai (ông bà, cô dì chú bác…) (3)'],
                ['deg1', 'Người thân bậc một (cha/mẹ/anh/chị/em ruột) (5)'],
              ] as const
            ).map(([v, label]) => (
              <button key={v} type="button" style={choiceBtnStyle(famHx === v)} onClick={() => setFamHx(v)}>
                {label}
              </button>
            ))}
          </div>
          {renderBottomNav(
            <>
              <OutlineBtn children="← Quay lại" onClick={() => setPhase('pregnant_gate')} />
              <PrimaryBtn
                disabled={activity30 === null || vegDaily === null || onHtnTx === null || histHg === null || famHx === null || bmi == null}
                onClick={() => setPhase('np_result')}
                children="Tính điểm →"
              />
            </>,
          )}
        </>
      ) : null}

      {phase === 'np_result' && findrisc && riskBand ? (
        <>
          <div style={{ fontSize: 15, fontWeight: 500, marginBottom: 12 }}>Tổng điểm ModAsian FINDRISC: {findrisc.score} / 26</div>
          <div style={{ background: '#F9F9F8', borderRadius: 10, padding: 14, marginBottom: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 6 }}>Phân tầng: {riskBandLabelVi(riskBand)}</div>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: '#001f2a' }}>
              {riskBandAdvice(riskBand).map((line, i) => (
                <li key={i} style={{ marginBottom: 4 }}>
                  {line}
                </li>
              ))}
            </ul>
          </div>
          <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 8 }}>Gợi ý gói (theo tầng nguy cơ)</div>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: '#001f2a', marginBottom: 16 }}>
            {npSuggestedPackages().map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          {renderBottomNav(
            <>
              <OutlineBtn children="← Quay lại" onClick={() => setPhase('findrisc')} />
              <OutlineBtn
                children="Chọn bác sĩ & gói (chưa có xét nghiệm)"
                onClick={() => {
                  if (!riskBand || onHtnTx === null) return;
                  finishSurveyAndBrowse({
                    branch: 'not_pregnant',
                    riskBand,
                    npLab: null,
                    labSkipped: true,
                    onHtnTx: onHtnTx === true,
                  });
                }}
              />
              <PrimaryBtn onClick={() => setPhase('np_labs')} children="Nhập kết quả xét nghiệm →" />
            </>,
          )}
        </>
      ) : null}

      {phase === 'np_labs' ? (
        <>
          <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 8 }}>Cung cấp kết quả xét nghiệm (FPG — HbA1c — OGTT)?</div>
          <div style={{ fontSize: 12, color: '#5F5E5A', marginBottom: 16 }}>
            Chọn kết luận theo tiêu chuẩn đã dùng tại cơ sở khám (cần tham khảo ý kiến bác sĩ).
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
            <button type="button" style={choiceBtnStyle(npLab === 'dm')} onClick={() => setNpLab('dm')}>
              Đái tháo đường
            </button>
            <button type="button" style={choiceBtnStyle(npLab === 'predm')} onClick={() => setNpLab('predm')}>
              Tiền đái tháo đường
            </button>
            <button type="button" style={choiceBtnStyle(npLab === 'normal')} onClick={() => setNpLab('normal')}>
              Bình thường
            </button>
          </div>
          {npLab === 'dm' ? (
            <div style={{ background: '#E1F5EE', padding: 12, borderRadius: 8, fontSize: 13, marginBottom: 12 }}>
              Đề xuất: Gói quản lý tăng đường huyết + tư vấn lối sống.
            </div>
          ) : null}
          {npLab === 'predm' ? (
            <div style={{ background: '#E1F5EE', padding: 12, borderRadius: 8, fontSize: 13, marginBottom: 12 }}>
              Đề xuất: Gói quản lý tiền đái tháo đường + tư vấn lối sống.
            </div>
          ) : null}
          {npLab === 'normal' && riskBand && ['low', 'slight'].includes(riskBand) ? (
            <div style={{ background: '#F9F9F8', padding: 12, borderRadius: 8, fontSize: 13, marginBottom: 12 }}>
              Đề xuất: Gói tư vấn lối sống.
            </div>
          ) : null}
          {npLab === 'normal' && riskBand === 'medium' ? (
            <div style={{ background: '#F9F9F8', padding: 12, borderRadius: 8, fontSize: 13, marginBottom: 12 }}>
              Đề xuất: Gói tư vấn lối sống; xét nghiệm lại mỗi năm.
            </div>
          ) : null}
          {npLab === 'normal' && riskBand && ['high', 'very_high'].includes(riskBand) ? (
            <div style={{ background: '#FAEEDA', padding: 12, borderRadius: 8, fontSize: 13, marginBottom: 12 }}>
              Nguy cơ cao/rất cao: đề xuất theo dõi 6–12 tháng (hoặc 3–6 tháng nếu rất cao) + gói tư vấn lối sống.
            </div>
          ) : null}
          <label style={{ display: 'flex', gap: 8, fontSize: 13, marginBottom: 16, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={npSkipLabs}
              onChange={(e) => {
                setNpSkipLabs(e.target.checked);
                if (e.target.checked) setNpLab(null);
              }}
            />
            Chưa có xét nghiệm / bỏ qua phần này
          </label>
          {renderBottomNav(
            <>
              <OutlineBtn children="← Quay lại" onClick={() => setPhase('np_result')} />
              <OutlineBtn children="Làm lại" onClick={resetFlow} />
              <OutlineBtn children="Tùy chỉnh gói ngay" onClick={() => props.goConfigSmart()} />
              <PrimaryBtn
                disabled={!riskBand || onHtnTx === null}
                onClick={() => {
                  if (!riskBand || onHtnTx === null) return;
                  finishSurveyAndBrowse({
                    branch: 'not_pregnant',
                    riskBand,
                    npLab,
                    labSkipped: npSkipLabs || npLab === null,
                    onHtnTx: onHtnTx === true,
                  });
                }}
                children="Chọn bác sĩ & gói →"
              />
            </>,
          )}
        </>
      ) : null}

      {phase === 'preg_ga' ? (
        <>
          <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 12 }}>B2. Đang mang thai — chọn giai đoạn</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {(
              [
                ['lt24', 'Dưới 24 tuần'],
                ['24_28', '24–28 tuần'],
                ['gt28', 'Sau 28 tuần'],
                ['postpartum', 'Sau sinh (4–12 tuần, OGTT sau sinh)'],
              ] as const
            ).map(([v, label]) => (
              <button key={v} type="button" style={choiceBtnStyle(pregGa === v)} onClick={() => setPregGa(v)}>
                {label}
              </button>
            ))}
          </div>
          {renderBottomNav(
            <>
              <OutlineBtn children="← Quay lại" onClick={() => setPhase('pregnant_gate')} />
              <PrimaryBtn
                disabled={!pregGa}
                onClick={() => {
                  if (pregGa === 'postpartum') setPhase('postpartum');
                  else if (pregGa === 'lt24') setPhase('preg_risk24');
                  else setPhase('preg_tests');
                }}
                children="Tiếp theo →"
              />
            </>,
          )}
        </>
      ) : null}

      {phase === 'preg_risk24' ? (
        <>
          <div style={{ fontSize: 13, color: '#5F5E5A', marginBottom: 16 }}>
            Có chỉ định sàng lọc sớm khi BMI ≥ 23 kg/m² kèm ít nhất một yếu tố bên dưới.
          </div>
          <div style={{ marginBottom: 8, fontSize: 13, fontWeight: 500 }}>BMI hiện tại (kg/m²)</div>
          <input
            type="number"
            value={bmiPreg}
            onChange={(e) => setBmiPreg(Number(e.target.value))}
            style={{ width: '100%', height: 40, border: '0.5px solid #D1D1CF', borderRadius: 8, paddingLeft: 10, marginBottom: 16 }}
          />
          <div style={{ marginBottom: 8, fontSize: 13, fontWeight: 500 }}>Yếu tố kèm theo (chọn các mục đúng với anh/chị)</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {PREG_RISK_EXTRA.map((c) => (
              <label
                key={c.id}
                style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 13, cursor: 'pointer', padding: 8, border: '0.5px solid #E5E5E3', borderRadius: 8 }}
              >
                <input type="checkbox" checked={pregExtra.has(c.id)} onChange={() => togglePreg(c.id)} />
                <span>{c.label}</span>
              </label>
            ))}
          </div>
          <div style={{ marginTop: 16, fontSize: 13, background: '#F9F9F8', padding: 12, borderRadius: 8 }}>
            {bmiPreg >= 23 && pregExtra.size > 0 ? (
              <span>Có yếu tố nguy cơ theo hướng dẫn — đề xuất xét nghiệm: đường huyết đói, HbA1c, OGTT.</span>
            ) : (
              <span>Chưa đủ tiêu chí sàng lọc sớm trong tài liệu — nhắc kiểm tra ĐTĐ thai kỳ tuần 24–28 tại cơ sở y tế.</span>
            )}
          </div>
          {renderBottomNav(
            <>
              <OutlineBtn children="← Quay lại" onClick={() => setPhase('preg_ga')} />
              <PrimaryBtn onClick={() => setPhase('preg_tests')} children="Tiếp theo →" />
            </>,
          )}
        </>
      ) : null}

      {phase === 'preg_tests' ? (
        <>
          <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 8 }}>Phân loại theo xét nghiệm (tại cơ sở y tế)</div>
          {pregGa === '24_28' || pregGa === 'gt28' ? (
            <div style={{ fontSize: 12, color: '#5F5E5A', marginBottom: 12 }}>
              {pregGa === 'gt28'
                ? 'Sau 28 tuần: cần kiểm tra ĐTĐ thai kỳ ngay tại cơ sở y tế.'
                : 'Tuần 24–28: nên thực hiện sàng lọc ĐTĐ thai kỳ tại cơ sở y tế.'}
            </div>
          ) : null}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
            <button type="button" style={choiceBtnStyle(pregLab === 'dm')} onClick={() => setPregLab('dm')}>
              Đái tháo đường thai kỳ
            </button>
            <button type="button" style={choiceBtnStyle(pregLab === 'igt')} onClick={() => setPregLab('igt')}>
              Rối loạn dung nạp đường / tiền ĐTĐ thai kỳ
            </button>
            <button type="button" style={choiceBtnStyle(pregLab === 'normal')} onClick={() => setPregLab('normal')}>
              Bình thường
            </button>
          </div>
          {pregLab === 'dm' ? (
            <div style={{ background: '#E1F5EE', padding: 12, borderRadius: 8, fontSize: 13, marginBottom: 12 }}>
              Đề xuất: Gói quản lý đái tháo đường thai kỳ (thời gian theo dõi gợi ý: đến tuần 40 thai kỳ, trừ khi bác sĩ chỉ định khác).
            </div>
          ) : null}
          {pregLab === 'igt' ? (
            <div style={{ background: '#E1F5EE', padding: 12, borderRadius: 8, fontSize: 13, marginBottom: 12 }}>
              Đề xuất: Gói quản lý tiền đái tháo đường; nhắc sàng lọc ĐTĐ thai kỳ tuần 24–28 nếu chưa làm đầy đủ.
            </div>
          ) : null}
          {pregLab === 'normal' ? (
            <div style={{ background: '#F9F9F8', padding: 12, borderRadius: 8, fontSize: 13, marginBottom: 12 }}>
              Không đề xuất gói bắt buộc; tiếp tục theo dõi thai kỳ và nhắc lịch theo hướng dẫn bác sĩ.
            </div>
          ) : null}
          {renderBottomNav(
            <>
              <OutlineBtn
                children="← Quay lại"
                onClick={() => {
                  if (pregGa === 'lt24') setPhase('preg_risk24');
                  else setPhase('preg_ga');
                }}
              />
              <OutlineBtn children="Làm lại" onClick={resetFlow} />
              <OutlineBtn children="Tùy chỉnh gói ngay" onClick={() => props.goConfigSmart()} />
              <PrimaryBtn
                disabled={!pregLab}
                onClick={() => {
                  if (!pregLab) return;
                  finishSurveyAndBrowse({ branch: 'pregnant', pregLab });
                }}
                children="Chọn bác sĩ & gói →"
              />
            </>,
          )}
        </>
      ) : null}

      {phase === 'postpartum' ? (
        <>
          <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 12 }}>Kết quả OGTT 75g sau sinh (4–12 tuần)</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
            <button type="button" style={choiceBtnStyle(ppLab === 'dm')} onClick={() => setPpLab('dm')}>
              Đái tháo đường
            </button>
            <button type="button" style={choiceBtnStyle(ppLab === 'predm')} onClick={() => setPpLab('predm')}>
              Tiền đái tháo đường
            </button>
            <button type="button" style={choiceBtnStyle(ppLab === 'normal')} onClick={() => setPpLab('normal')}>
              Bình thường
            </button>
          </div>
          {ppLab === 'dm' ? (
            <div style={{ background: '#E1F5EE', padding: 12, borderRadius: 8, fontSize: 13 }}>Đề xuất: Gói quản lý đường huyết.</div>
          ) : null}
          {ppLab === 'predm' ? (
            <div style={{ background: '#E1F5EE', padding: 12, borderRadius: 8, fontSize: 13 }}>Đề xuất: Gói quản lý tiền đái tháo đường.</div>
          ) : null}
          {ppLab === 'normal' ? (
            <div style={{ background: '#F9F9F8', padding: 12, borderRadius: 8, fontSize: 13 }}>
              Khuyến nghị tầm soát đái tháo đường type 2 hoặc tiền ĐTĐ mỗi 1–3 năm.
            </div>
          ) : null}
          {renderBottomNav(
            <>
              <OutlineBtn children="← Quay lại" onClick={() => setPhase('preg_ga')} />
              <OutlineBtn children="Làm lại" onClick={resetFlow} />
              <OutlineBtn children="Tùy chỉnh gói ngay" onClick={() => props.goConfigSmart()} />
              <PrimaryBtn
                disabled={!ppLab}
                onClick={() => {
                  if (!ppLab) return;
                  finishSurveyAndBrowse({ branch: 'postpartum', ppLab });
                }}
                children="Chọn bác sĩ & gói →"
              />
            </>,
          )}
        </>
      ) : null}
    </div>
  );
}

/**
 * Ánh xạ kết quả khảo sát tầm soát ĐTĐ → mã gói catalog (pkg-01 … pkg-16).
 */

/** sessionStorage — màn Chọn bác sĩ đọc để hiển thị gợi ý */
export const PATIENT_SURVEY_RECOMMENDED_CATALOG_IDS_KEY = 'patientSurveyRecommendedCatalogIds';
export type SurveyRecBranch =
  | {
      branch: 'diagnosed';
      pkgChoice: 'type1' | 'type2' | 'gestational';
      comorbHtn: boolean;
      comorbArr: boolean;
    }
  | {
      branch: 'not_pregnant';
      riskBand: 'low' | 'slight' | 'medium' | 'high' | 'very_high';
      npLab: 'dm' | 'predm' | 'normal' | null;
      /** Đã bỏ qua / chưa có xét nghiệm — chỉ dùng phân tầng nguy cơ */
      labSkipped: boolean;
      onHtnTx: boolean;
    }
  | {
      branch: 'pregnant';
      pregLab: 'dm' | 'igt' | 'normal' | null;
    }
  | {
      branch: 'postpartum';
      ppLab: 'dm' | 'predm' | 'normal' | null;
    };

function uniq(ids: string[]): string[] {
  return [...new Set(ids.filter(Boolean))];
}

export function recommendedCatalogIdsFromSurvey(input: SurveyRecBranch): string[] {
  const out: string[] = [];

  if (input.branch === 'diagnosed') {
    if (input.pkgChoice === 'type1') out.push('pkg-09', 'pkg-10');
    if (input.pkgChoice === 'type2') out.push('pkg-06', 'pkg-07', 'pkg-08');
    if (input.pkgChoice === 'gestational') out.push('pkg-11', 'pkg-12');
    if (input.comorbHtn) out.push('pkg-02', 'pkg-03', 'pkg-04');
    if (input.comorbArr) out.push('pkg-05');
    return uniq(out);
  }

  if (input.branch === 'not_pregnant') {
    const { riskBand, npLab, labSkipped, onHtnTx } = input;
    const lab = labSkipped ? null : npLab;

    if (lab === 'dm') {
      out.push('pkg-06', 'pkg-07', 'pkg-08');
    } else if (lab === 'predm') {
      out.push('pkg-06', 'pkg-07', 'pkg-08', 'pkg-16');
    } else {
      if (riskBand === 'low' || riskBand === 'slight') {
        out.push('pkg-16');
      } else if (riskBand === 'medium') {
        out.push('pkg-16', 'pkg-06', 'pkg-07');
      } else {
        out.push('pkg-06', 'pkg-07', 'pkg-08', 'pkg-16');
      }
    }
    if (onHtnTx) out.push('pkg-02', 'pkg-03', 'pkg-04');
    return uniq(out);
  }

  if (input.branch === 'pregnant') {
    const { pregLab } = input;
    if (pregLab === 'dm') out.push('pkg-11', 'pkg-12');
    else if (pregLab === 'igt') out.push('pkg-06', 'pkg-07', 'pkg-11', 'pkg-12');
    else out.push('pkg-15', 'pkg-16');
    return uniq(out);
  }

  if (input.branch === 'postpartum') {
    const { ppLab } = input;
    if (ppLab === 'dm') out.push('pkg-06', 'pkg-07', 'pkg-08');
    else if (ppLab === 'predm') out.push('pkg-06', 'pkg-07', 'pkg-16');
    else out.push('pkg-01', 'pkg-15');
    return uniq(out);
  }

  return [];
}

export type SurveyDoctorForMatch = {
  id: string;
  name: string;
  specialty: string;
  hospital: string;
  initials: string;
  packageCatalogIds: string[];
};

export type DoctorPackageMatch = {
  doctor: SurveyDoctorForMatch;
  matchingCatalogIds: string[];
};

export function matchDoctorsToRecommendedPackages(
  doctors: SurveyDoctorForMatch[],
  recommendedIds: string[],
): DoctorPackageMatch[] {
  const rec = new Set(recommendedIds);
  if (rec.size === 0) return [];

  const rows: DoctorPackageMatch[] = [];
  for (const d of doctors) {
    const matchingCatalogIds = d.packageCatalogIds.filter((id) => rec.has(id));
    if (matchingCatalogIds.length === 0) continue;
    rows.push({ doctor: d, matchingCatalogIds });
  }
  rows.sort((a, b) => b.matchingCatalogIds.length - a.matchingCatalogIds.length);
  return rows;
}

import {
  GraduationProjectPlan,
  TrackRequirementFile,
  VocationalTrackId,
  UiLanguage,
  getTrackLabel,
  getCoreSubjectLabel,
  getLevelLabel,
} from '../types/project';

const DRAFTS_STORAGE_KEY = 'amal_nazareth_drafts_v1';
const TRACK_REQ_STORAGE_KEY = 'amal_nazareth_track_requirements_v1';

export type TrackRequirementsMap = Partial<Record<VocationalTrackId, TrackRequirementFile>>;

export function loadTrackRequirements(): TrackRequirementsMap {
  try {
    const raw = localStorage.getItem(TRACK_REQ_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as TrackRequirementsMap) : {};
  } catch {
    return {};
  }
}

export function saveTrackRequirements(map: TrackRequirementsMap): void {
  try {
    localStorage.setItem(TRACK_REQ_STORAGE_KEY, JSON.stringify(map));
  } catch (err) {
    console.warn('Could not persist large requirements file to localStorage:', err);
  }
}

export function loadLocalDrafts(): GraduationProjectPlan[] {
  try {
    const raw = localStorage.getItem(DRAFTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLocalDraft(plan: GraduationProjectPlan): GraduationProjectPlan[] {
  const drafts = loadLocalDrafts();
  const stamped: GraduationProjectPlan = {
    ...plan,
    updatedAtIso: new Date().toISOString(),
  };
  const filtered = drafts.filter((d) => d.id !== stamped.id);
  const next = [stamped, ...filtered].slice(0, 30);
  try {
    localStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(next));
  } catch (err) {
    console.error('Failed to persist local draft:', err);
  }
  return next;
}

export function deleteLocalDraft(projectId: string): GraduationProjectPlan[] {
  const drafts = loadLocalDrafts().filter((d) => d.id !== projectId);
  try {
    localStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(drafts));
  } catch (err) {
    console.error('Failed to delete local draft:', err);
  }
  return drafts;
}

export function formatPlanAsText(plan: GraduationProjectPlan, uiLang: UiLanguage): string {
  const trackText =
    plan.secondaryTrack && plan.secondaryTrack !== 'none'
      ? `${getTrackLabel(plan.primaryTrack, uiLang)} + ${getTrackLabel(plan.secondaryTrack, uiLang)}`
      : getTrackLabel(plan.primaryTrack, uiLang);

  const lines: string[] = [
    `مدرسة עמל נצרת — خطة مشروع تخرج (פרויקט גמר)`,
    `التخصص: ${trackText}`,
    `موضوع الأساس (מקצוע ליבה): ${getCoreSubjectLabel(plan.coreSubject, uiLang)}`,
    `المستوى: ${getLevelLabel(plan.level, uiLang)}`,
    ``,
    `1. عنوان المشروع وفكرته العامة (שם הפרויקט ורעיון מרכזי):`,
    `${plan.title}`,
    `${plan.summary}`,
    ``,
    `2. أهداف المشروع (מטרות הפרויקט):`,
    ...plan.goals.map((g, i) => `  ${i + 1}. ${g}`),
    ``,
    `3. تقسيم الأدوار والتعاون (חלוקת תפקידים ושיתוף פעולה):`,
    `- الطالب في التخصص المهني: ${plan.vocationalStudentRole}`,
    `- تكامل معلم موضوع الأساس: ${plan.coreTeacherIntegration}`,
    ``,
    `4. مراحل التنفيذ والجدول الزمني (שלבי ביצוע ולוח זמנים):`,
    ...plan.phases.map(
      (p) => `  المرحلة ${p.phaseNumber}: ${p.title} (${p.duration}) — ${p.deliverables}`
    ),
    ``,
    `5. نموذج التقييم المبسط (מחוון הערכה):`,
    ...plan.rubric.map((r) => `  - ${r.label} (${r.weight}%): ${r.description}`),
  ];

  return lines.join('\n');
}

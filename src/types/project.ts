export type VocationalTrackId =
  | 'ict'
  | 'hair_makeup'
  | 'digital_marketing'
  | 'culinary'
  | 'autotronics';

export type SecondaryTrackId = 'none' | VocationalTrackId;

export type CoreSubjectId =
  | 'none'
  | 'math'
  | 'english'
  | 'arabic'
  | 'hebrew'
  | 'civics';

export type StudentLevel = 'beginner' | 'intermediate' | 'advanced';

export type OutputLanguage = 'ar' | 'he' | 'bilingual';

export type UiLanguage = 'ar' | 'he' | 'bilingual';

export interface ProjectPhase {
  phaseNumber: number;
  title: string;
  duration: string;
  deliverables: string;
}

export interface RubricCriterion {
  key: 'practical' | 'theoretical' | 'creativity' | 'timeliness';
  label: string;
  weight: number;
  description: string;
}

export interface GraduationProjectPlan {
  id: string;
  primaryTrack: VocationalTrackId;
  secondaryTrack: SecondaryTrackId;
  coreSubject: CoreSubjectId;
  level: StudentLevel;
  outputLanguage: OutputLanguage;
  title: string;
  summary: string;
  goals: string[];
  vocationalStudentRole: string;
  coreTeacherIntegration: string;
  phases: ProjectPhase[];
  rubric: RubricCriterion[];
  followUpQuestion: string;
  updatedAtIso?: string;
}

export interface SchoolProjectDocument extends Omit<GraduationProjectPlan, 'followUpQuestion' | 'updatedAtIso'> {
  authorUid: string;
  authorName: string;
  isPublic: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  planSnapshot?: GraduationProjectPlan | null;
}

export interface TrackMeta {
  id: VocationalTrackId;
  number: number;
  ar: string;
  he: string;
  shortAr: string;
  shortHe: string;
}

export interface CoreSubjectMeta {
  id: CoreSubjectId;
  ar: string;
  he: string;
}

export const VOCATIONAL_TRACKS: TrackMeta[] = [
  {
    id: 'ict',
    number: 1,
    ar: 'الحوسبة والشبكات',
    he: 'תקשוב',
    shortAr: 'تكشوف وشبكات',
    shortHe: 'תקשוב',
  },
  {
    id: 'hair_makeup',
    number: 2,
    ar: 'تصفيف الشعر والمكياج',
    he: 'עיצוב שיער ואיפור',
    shortAr: 'تجميل وتصفيف',
    shortHe: 'עיצוב שיער',
  },
  {
    id: 'digital_marketing',
    number: 3,
    ar: 'التسويق الرقمي',
    he: 'שיווק דיגיטלי',
    shortAr: 'تسويق رقمي',
    shortHe: 'שיווק דיגיטלי',
  },
  {
    id: 'culinary',
    number: 4,
    ar: 'الطبخ وفنون الطهي',
    he: 'טבחות',
    shortAr: 'فنون الطهي',
    shortHe: 'טבחות',
  },
  {
    id: 'autotronics',
    number: 5,
    ar: 'الأوتوترونيكا وهندسة السيارات',
    he: 'אוטוטרוניקה',
    shortAr: 'أوتوترونيكا',
    shortHe: 'אוטוטרוניקה',
  },
];

export const CORE_SUBJECTS: CoreSubjectMeta[] = [
  { id: 'none', ar: 'بدون موضوع أساس', he: 'ללא מקצוע ליבה' },
  { id: 'math', ar: 'الرياضيات', he: 'מתמטיקה' },
  { id: 'english', ar: 'اللغة الإنجليزية', he: 'אנגלית' },
  { id: 'arabic', ar: 'اللغة العربية', he: 'ערבית' },
  { id: 'hebrew', ar: 'اللغة العبرية', he: 'עברית' },
  { id: 'civics', ar: 'المدنيات', he: 'אזרחות' },
];

export const STUDENT_LEVELS: { id: StudentLevel; ar: string; he: string }[] = [
  { id: 'beginner', ar: 'مبتدئ', he: 'מתחיל' },
  { id: 'intermediate', ar: 'متوسط', he: 'בינוני' },
  { id: 'advanced', ar: 'متقدم', he: 'מתקדם' },
];

export const OUTPUT_LANGUAGES: { id: OutputLanguage; ar: string; he: string }[] = [
  { id: 'ar', ar: 'العربية', he: 'ערבית' },
  { id: 'he', ar: 'العبرية', he: 'עברית' },
  { id: 'bilingual', ar: 'ثنائي اللغة', he: 'דו-לשוני' },
];

export function getTrackLabel(id: SecondaryTrackId, lang: UiLanguage): string {
  if (id === 'none') return '';
  const found = VOCATIONAL_TRACKS.find((t) => t.id === id);
  if (!found) return id;
  if (lang === 'ar') return `${found.ar} (${found.he})`;
  if (lang === 'he') return found.he;
  return `${found.ar} · ${found.he}`;
}

export function getCoreSubjectLabel(id: CoreSubjectId, lang: UiLanguage): string {
  const found = CORE_SUBJECTS.find((c) => c.id === id);
  if (!found) return id;
  if (lang === 'ar') return id === 'none' ? found.ar : `${found.ar} (${found.he})`;
  if (lang === 'he') return found.he;
  return `${found.ar} · ${found.he}`;
}

export function getLevelLabel(id: StudentLevel, lang: UiLanguage): string {
  const found = STUDENT_LEVELS.find((l) => l.id === id);
  if (!found) return id;
  if (lang === 'ar') return found.ar;
  if (lang === 'he') return found.he;
  return `${found.ar} · ${found.he}`;
}

export type VidsVideoStyle = 'pitch' | 'process' | 'marketing';

export type VidsPromptLanguage = 'en' | 'ar' | 'he';

export interface VidsScene {
  sceneNumber: number;
  title: string;
  visualCue: string;
  voiceover: string;
  onScreenText: string;
}

export interface VidsPromptResult {
  vidsPrompt: string;
  videoTitle: string;
  durationEstimate: string;
  scenes: VidsScene[];
}

export interface TrackRequirementFile {
  trackId: VocationalTrackId;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  base64Data?: string;
  textContent?: string;
  uploadedAtIso: string;
}



import { UiLanguage } from '../types/project';

export interface UiCopy {
  brandTitle: string;
  navAdvisor: string;
  navLibrary: string;
  navDrafts: string;
  navHelp: string;
  newProjectBtn: string;
  uiLangLabel: string;
  signInBtn: string;
  signOutBtn: string;
  teacherConnected: string;
  exportPdfAlwaysBtn: string;
  prevPageBtn: string;
  nextPageBtn: string;
  pageLabel: string;
  ofLabel: string;
  heroTitle: string;
  heroSubtitle: string;
  welcomeGreeting: string;
  welcomeChecklistTitle: string;
  welcomeStep1: string;
  welcomeStep2: string;
  welcomeStep3: string;
  welcomeStep4: string;
  quickBuilderTitle: string;
  primaryTrackLabel: string;
  secondaryTrackLabel: string;
  noCombineOption: string;
  coreSubjectLabel: string;
  levelLabel: string;
  outputLangLabel: string;
  generatePlanBtn: string;
  generatingBtn: string;
  updateExistingPlanBtn: string;
  generateNewPlanBtn: string;
  resetBuilderBtn: string;
  editPlanBtn: string;
  saveEditsBtn: string;
  cancelEditsBtn: string;
  customRefinePlaceholder: string;
  customRefineBtn: string;
  rubricWeightSumLabel: string;
  chatPlaceholder: string;
  sendChatBtn: string;
  shorthandHint: string;
  planStageEmptyTitle: string;
  planStageEmptyBody: string;
  copyPlanBtn: string;
  copiedBtn: string;
  printPdfBtn: string;
  saveDraftBtn: string;
  savedDraftBtn: string;
  publishLibraryBtn: string;
  publishedLibraryBtn: string;
  publishingBtn: string;
  signInToPublishHint: string;
  section1Title: string;
  section2Title: string;
  section3Title: string;
  studentRoleLabel: string;
  coreIntegrationLabel: string;
  section4Title: string;
  section5Title: string;
  rubricInteractiveHint: string;
  rubricCriterionCol: string;
  rubricWeightCol: string;
  rubricScoreCol: string;
  rubricTotalLabel: string;
  quickAdjustDifficulty: string;
  quickReduceCost: string;
  quickAddDetails: string;
  libraryTitle: string;
  librarySubtitle: string;
  libraryFilterAll: string;
  librarySignInNotice: string;
  libraryLoadBtn: string;
  libraryPdfBtn: string;
  libraryDeleteBtn: string;
  libraryStarterLabel: string;
  librarySharedLabel: string;
  draftsTitle: string;
  draftsSubtitle: string;
  draftsEmpty: string;
  draftLoadBtn: string;
  draftDeleteBtn: string;
  helpTitle: string;
  helpSubtitle: string;
  helpHowItWorksTitle: string;
  helpShorthandTitle: string;
  helpShorthandDesc: string;
  helpTryBtn: string;
  helpTracksTitle: string;
  helpPdfTitle: string;
  helpPdfBody: string;
  helpBackAdvisorBtn: string;
  blankWorksheetTitle: string;
  blankWorksheetSubtitle: string;
  vidsSectionTitle: string;
  vidsSectionSubtitle: string;
  vidsStyleLabel: string;
  vidsStylePitch: string;
  vidsStyleProcess: string;
  vidsStyleMarketing: string;
  vidsLangLabel: string;
  vidsLangEn: string;
  vidsLangAr: string;
  vidsLangHe: string;
  vidsGenerateBtn: string;
  vidsGeneratingBtn: string;
  vidsPromptBoxLabel: string;
  vidsCopyPromptBtn: string;
  vidsStoryboardTitle: string;
  vidsVisualCueLabel: string;
  vidsVoiceoverLabel: string;
  vidsOnScreenLabel: string;
  reqFileTitle: string;
  reqFileUploadBtn: string;
  reqFileReplaceBtn: string;
  reqFileRemoveBtn: string;
  reqFileFormatsHint: string;
  reqFileAttachedLabel: string;
  reqFileSizeError: string;
  reqFileTypeError: string;
  errorTitle: string;
  copyrightText: string;
  contactEmailLabel: string;
}

const AR_COPY: UiCopy = {
  brandTitle: 'עמל נצרת · مستشار مشاريع التخرج',
  navAdvisor: 'المستشار الذكي',
  navLibrary: 'مكتبة المدرسة',
  navDrafts: 'مسوداتي',
  navHelp: 'مساعدة',
  newProjectBtn: 'مشروع جديد',
  uiLangLabel: 'لغة الواجهة',
  signInBtn: 'دخول المعلم (Google)',
  signOutBtn: 'تسجيل خروج',
  teacherConnected: 'حساب المعلم',
  exportPdfAlwaysBtn: 'إخراج لملف PDF',
  prevPageBtn: 'الصفحة السابقة',
  nextPageBtn: 'الصفحة التالية',
  pageLabel: 'صفحة',
  ofLabel: 'من',
  heroTitle: 'تخطيط مشاريع التخرج (פרויקט גמר) لطلاب עמל נצרת',
  heroSubtitle:
    'أداة تربوية عملية تربط التخصصات المهنية بمواضيع الأساس (מקצועות ליבה) وتولّد خطة تنفيذ ومحوّن تقييم (מחוון) جاهزاً للطباعة في ثوانٍ.',
  welcomeGreeting:
    'أهلاً بك زميلي المعلم في مستشار مشاريع التخرج (פרויקט גמר) لمدرسة עמל נצרת. اختر من القائمة أو اكتب اختياراتك مباشرة (مثلاً: 4 مع 3، متوسط، عربي):',
  welcomeChecklistTitle: 'الاختيارات السريعة الأربعة:',
  welcomeStep1: '1. التخصص الرئيسي للمشروع (أو دمج بين تخصصين).',
  welcomeStep2: '2. موضوع الأساس المرافق (מקצוע ליבה) — اختياري.',
  welcomeStep3: '3. مستوى الطلاب (مبتدئ / متوسط / متقدم).',
  welcomeStep4: '4. لغة المخرجات المفضلة (العربية / العبرية / ثنائي اللغة).',
  quickBuilderTitle: 'لوحة الإعداد السريع',
  primaryTrackLabel: '1. التخصص الرئيسي',
  secondaryTrackLabel: 'دمج تخصص ثانٍ (اختياري)',
  noCombineOption: 'تخصص واحد فقط',
  coreSubjectLabel: '2. موضوع الأساس (מקצוע ליבה)',
  levelLabel: '3. مستوى الطلاب',
  outputLangLabel: '4. لغة المخرجات',
  generatePlanBtn: 'توليد خطة المشروع',
  generatingBtn: 'جاري إعداد الخطة...',
  updateExistingPlanBtn: 'تحديث الخطة الحالية بالاختيارات',
  generateNewPlanBtn: 'توليد خطة جديدة من البداية',
  resetBuilderBtn: 'حذف المتطلبات والبدء من جديد',
  editPlanBtn: 'تعديل الخطة',
  saveEditsBtn: 'حفظ التعديلات',
  cancelEditsBtn: 'إلغاء',
  customRefinePlaceholder: 'اطلب تعديلاً مخصصاً على هذه الخطة (مثلاً: أضف ميزانية أو بدّل الأداة)...',
  customRefineBtn: 'تطبيق التعديل',
  rubricWeightSumLabel: 'مجموع الأوزان:',
  chatPlaceholder: 'اكتب أرقاماً (مثل: 4 مع 3، متوسط، عربي) أو اطلب تعديلاً...',
  sendChatBtn: 'إرسال',
  shorthandHint: 'تلميح: يمكنك كتابة الأرقام مباشرة مثل "5 مع 1، متقدم، ثنائي" أو الضغط على لوحة الإعداد.',
  planStageEmptyTitle: 'خطة مشروع التخرج ستظهر هنا',
  planStageEmptyBody:
    'اختر التخصص المهني وموضوع الأساس من اللوحة أو أرسل اختيارك في المحادثة لتوليد الخطة الكاملة، الجدول الزمني، ونموذج التقييم (מחוון הערכה). كما يمكنك دائماً الضغط على "إخراج لملف PDF" لطباعة نموذج تخطيط فارغ.',
  copyPlanBtn: 'نسخ الخطة',
  copiedBtn: 'تم النسخ',
  printPdfBtn: 'إخراج لملف PDF',
  saveDraftBtn: 'حفظ في مسوداتي',
  savedDraftBtn: 'حُفظت المسودة',
  publishLibraryBtn: 'مشاركة بمكتبة المدرسة',
  publishedLibraryBtn: 'تمت المشاركة',
  publishingBtn: 'جاري النشر...',
  signInToPublishHint: 'سجّل الدخول بحساب Google لمشاركة الخطة مع معلمي المدرسة.',
  section1Title: '1. عنوان المشروع وفكرته العامة (שם הפרויקט ורעיון מרכזי)',
  section2Title: '2. أهداف المشروع (מטרות הפרויקט)',
  section3Title: '3. تقسيم الأدوار والتعاون (חלוקת תפקידים ושיתוף פעולה)',
  studentRoleLabel: 'دور الطالب في التخصص المهني',
  coreIntegrationLabel: 'تكامل معلم موضوع الأساس (מקצוע ליבה)',
  section4Title: '4. مراحل التنفيذ والجدول الزمني (שלבי ביצוע ולוח זמנים)',
  section5Title: '5. نموذج التقييم المبسط (מחוון הערכה)',
  rubricInteractiveHint: 'اختبر احتساب العلامة النهائية بتحريك مؤشر النقاط لكل معيار:',
  rubricCriterionCol: 'المعيار والوصف',
  rubricWeightCol: 'الوزن',
  rubricScoreCol: 'العلامة التجريبية',
  rubricTotalLabel: 'المجموع التجريبي للعلامة',
  quickAdjustDifficulty: 'تعديل مستوى الصعوبة',
  quickReduceCost: 'تقليل التكلفة والمواد',
  quickAddDetails: 'إضافة تفاصيل ومخرجات',
  libraryTitle: 'مكتبة مشاريع مدرسة עמל נצרת',
  librarySubtitle:
    'نماذج مشاريع تخرج جاهزة للتصفح والتحميل والتعديل والإخراج بصيغة PDF، تشمل خططاً متعددة التخصصات ومشاركات المعلمين.',
  libraryFilterAll: 'جميع التخصصات',
  librarySignInNotice:
    'تعرض حالياً نماذج البداية المعتمدة. سجّل الدخول بحساب المعلم (Google) لعرض ومشاركة المشاريع الحية مع طاقم المدرسة.',
  libraryLoadBtn: 'فتح في المستشار',
  libraryPdfBtn: 'PDF',
  libraryDeleteBtn: 'حذف',
  libraryStarterLabel: 'نموذج مدرسة معتمد',
  librarySharedLabel: 'مشاركة طاقم المدرسة',
  draftsTitle: 'مسوداتي المحفوظة محلياً',
  draftsSubtitle: 'الخطط التي حفظتها على هذا المتصفح للرجوع السريع والإخراج لملف PDF.',
  draftsEmpty: 'لا توجد مسودات محفوظة بعد. ولّد خطة مشروع ثم اضغط على "حفظ في مسوداتي".',
  draftLoadBtn: 'متابعة التعديل',
  draftDeleteBtn: 'حذف',
  helpTitle: 'دليل المساعدة السريع لمعلمي עמל נצרת',
  helpSubtitle:
    'تعرف على خطوات استخدام المستشار الذكي، الاختصارات الرقمية السريعة، وكيفية إخراج أي خطة إلى ملف PDF جاهز للطلاب.',
  helpHowItWorksTitle: 'كيف تبني خطة مشروع تخرج في 4 خطوات؟',
  helpShorthandTitle: 'أمثلة الاختصارات الرقمية في المحادثة',
  helpShorthandDesc:
    'لا تحتاج لكتابة جمل طويلة. اكتب أرقام التخصصات والمستوى واللغة في خانة المحادثة أو جرب أحد الأمثلة التالية مباشرة:',
  helpTryBtn: 'تجربة المثال الآن',
  helpTracksTitle: 'مرجع أرقام التخصصات ومواضيع الأساس',
  helpPdfTitle: 'الإخراج الدائم لملف PDF والطباعة',
  helpPdfBody:
    'يتوفر زر "إخراج لملف PDF" دائماً في شريط الأدوات العلوي وعلى كل بطاقة في المكتبة والمسودات. عند الضغط عليه تُفتح نافذة الحفظ بصيغة PDF (Save as PDF) بتنسيق A4 نظيف مع ترويسة مدرسة עמל נצרת وجدول التقييم (מחוון) بدون أزرار أو فوضى بصرية. وإذا لم تولّد خطة بعد، سيجهز النظام نموذج تخطيط فارغاً للطباعة.',
  helpBackAdvisorBtn: 'العودة إلى المستشار الذكي',
  blankWorksheetTitle: 'نموذج تخطيط مشروع تخرج (نسخة فارغة للطباعة)',
  blankWorksheetSubtitle: 'يُستخدم هذا النموذج لتعبئة خطة مشروع التخرج يدوياً أو مع الطلاب في الورشة.',
  vidsSectionTitle: '6. توليد برومبت فيديو لبرنامج Google Vids (VIDS)',
  vidsSectionSubtitle:
    'أنشئ برومبت جاهزاً للنسخ داخل ميزة "Help me create" في Google Vids مع سيناريو المشاهد والتعليق الصوتي.',
  vidsStyleLabel: 'نمط الفيديو',
  vidsStylePitch: 'عرض للجنة التقييم',
  vidsStyleProcess: 'توثيق مراحل الورشة',
  vidsStyleMarketing: 'فيديو تسويقي للمشروع',
  vidsLangLabel: 'لغة برومبت VIDS',
  vidsLangEn: 'English (موصى به لـ VIDS)',
  vidsLangAr: 'العربية',
  vidsLangHe: 'עברית',
  vidsGenerateBtn: 'توليد برومبت VIDS',
  vidsGeneratingBtn: 'جاري إعداد برومبت الفيديو...',
  vidsPromptBoxLabel: 'البرومبت الجاهز للصق في Google Vids ("Help me create")',
  vidsCopyPromptBtn: 'نسخ برومبت VIDS',
  vidsStoryboardTitle: 'مخطط المشاهد المقترح (Storyboard)',
  vidsVisualCueLabel: 'المشهد البصري',
  vidsVoiceoverLabel: 'التعليق الصوتي',
  vidsOnScreenLabel: 'النص على الشاشة',
  reqFileTitle: 'ملف متطلبات المشروع للتخصص (اختياري — غير إجباري)',
  reqFileUploadBtn: 'رفع ملف متطلبات التخصص (اختياري)',
  reqFileReplaceBtn: 'تغيير الملف',
  reqFileRemoveBtn: 'إزالة',
  reqFileFormatsHint: 'اختياري: يمكنك التوليد مباشرة بدون ملف، أو إرفاق PDF أو صورة أو نص حتى 4MB.',
  reqFileAttachedLabel: 'ملف مرفق للتخصص',
  reqFileSizeError: 'حجم الملف يتجاوز 4 ميجابايت. يرجى اختيار ملف أصغر.',
  reqFileTypeError: 'صيغة الملف غير مدعومة. يرجى رفع PDF أو صورة أو ملف نصي.',
  errorTitle: 'تعذّر إتمام الطلب',
  copyrightText: '© 2026 جميع الحقوق محفوظة للأستاذ فياض محاميد · مدرسة التأهيل المهني עמל נצרת',
  contactEmailLabel: 'البريد الإلكتروني:',
};

const HE_COPY: UiCopy = {
  brandTitle: 'עמל נצרת · יועץ פרויקטי גמר',
  navAdvisor: 'היועץ החכם',
  navLibrary: 'ספריית בית הספר',
  navDrafts: 'הטיוטות שלי',
  navHelp: 'עזרה',
  newProjectBtn: 'פרויקט חדש',
  uiLangLabel: 'שפת ממשק',
  signInBtn: 'כניסת מורה (Google)',
  signOutBtn: 'יציאה',
  teacherConnected: 'חשבון מורה',
  exportPdfAlwaysBtn: 'ייצוא לקובץ PDF',
  prevPageBtn: 'העמוד הקודם',
  nextPageBtn: 'העמוד הבא',
  pageLabel: 'עמוד',
  ofLabel: 'מתוך',
  heroTitle: 'תכנון פרויקט גמר לתלמידי תיכון עמל נצרת',
  heroSubtitle:
    'כלי פדגוגי מעשי המחבר בין המגמות המקצועיות למקצועות הליבה ומפיק תוכנית עבודה ומחוון הערכה מוכן להדפסה תוך שניות.',
  welcomeGreeting:
    'שלום וברוכים הבאים ליועץ פרויקטי הגמר של תיכון עמל נצרת. בחרו מהרשימה או כתבו ישירות בצ׳אט (לדוגמה: 4 עם 3, בינוני, עברית):',
  welcomeChecklistTitle: 'ארבע הבחירות המהירות:',
  welcomeStep1: '1. המגמה הראשית לפרויקט (או שילוב בין שתי מגמות).',
  welcomeStep2: '2. מקצוע הליבה המלווה (רשות).',
  welcomeStep3: '3. רמת התלמידים (מתחיל / בינוני / מתקדם).',
  welcomeStep4: '4. שפת הפלט המועדפת (ערבית / עברית / דו-לשוני).',
  quickBuilderTitle: 'לוח בחירה מהירה',
  primaryTrackLabel: '1. מגמה ראשית',
  secondaryTrackLabel: 'שילוב מגמה שנייה (רשות)',
  noCombineOption: 'מגמה אחת בלבד',
  coreSubjectLabel: '2. מקצוע ליבה מלווה',
  levelLabel: '3. רמת התלמידים',
  outputLangLabel: '4. שפת הפלט',
  generatePlanBtn: 'צור תוכנית פרויקט',
  generatingBtn: 'מכין תוכנית...',
  updateExistingPlanBtn: 'עדכן תוכנית קיימת לפי הבחירות',
  generateNewPlanBtn: 'צור תוכנית חדשה מהתחלה',
  resetBuilderBtn: 'נקה דרישות והתחל מחדש',
  editPlanBtn: 'עריכת תוכנית',
  saveEditsBtn: 'שמור שינויים',
  cancelEditsBtn: 'ביטול',
  customRefinePlaceholder: 'בקשו שינוי מותאם בתוכנית זו (למשל: הוסף תקציב או החלף כלי)...',
  customRefineBtn: 'החל שינוי',
  rubricWeightSumLabel: 'סכום משקולות:',
  chatPlaceholder: 'הקלידו מספרים (למשל: 4 עם 3, בינוני, עברית) או בקשו התאמה...',
  sendChatBtn: 'שלח',
  shorthandHint: 'טיפ: ניתן להקליד מספרים ישירות כמו "5 עם 1, מתקדם, דו-לשוני" או לבחור מהלוח.',
  planStageEmptyTitle: 'תוכנית פרויקט הגמר תוצג כאן',
  planStageEmptyBody:
    'בחרו מגמה מקצועית ומקצוע ליבה מהלוח או שלחו הודעה בצ׳אט כדי להפיק תוכנית מלאה, לוח זמנים ומחוון הערכה. ניתן תמיד ללחוץ על "ייצוא לקובץ PDF" להדפסת טופס תכנון ריק.',
  copyPlanBtn: 'העתק תוכנית',
  copiedBtn: 'הועתק',
  printPdfBtn: 'ייצוא לקובץ PDF',
  saveDraftBtn: 'שמור בטיוטות שלי',
  savedDraftBtn: 'הטיוטה נשמרה',
  publishLibraryBtn: 'שתף בספריית בית הספר',
  publishedLibraryBtn: 'שותף בספרייה',
  publishingBtn: 'מפרסם...',
  signInToPublishHint: 'התחברו עם חשבון Google כדי לשתף את התוכנית עם צוות המורים.',
  section1Title: '1. שם הפרויקט ורעיון מרכזי',
  section2Title: '2. מטרות הפרויקט',
  section3Title: '3. חלוקת תפקידים ושיתוף פעולה',
  studentRoleLabel: 'תפקיד התלמיד במגמה המקצועית',
  coreIntegrationLabel: 'שילוב מורה מקצוע הליבה',
  section4Title: '4. שלבי ביצוע ולוח זמנים',
  section5Title: '5. מחוון הערכה',
  rubricInteractiveHint: 'בדקו את חישוב הציון הסופי על ידי הזזת הניקוד לכל קריטריון:',
  rubricCriterionCol: 'קריטריון ותיאור',
  rubricWeightCol: 'משקל',
  rubricScoreCol: 'ציון להדגמה',
  rubricTotalLabel: 'סך ציון משוקלל',
  quickAdjustDifficulty: 'התאמת רמת קושי',
  quickReduceCost: 'הוזלת עלויות וחומרים',
  quickAddDetails: 'הוספת פירוט ותוצרים',
  libraryTitle: 'ספריית פרויקטים · עמל נצרת',
  librarySubtitle:
    'מאגר תוכניות פרויקט גמר מוכנות לצפייה, עריכה וייצוא ישיר לקובץ PDF, כולל שיתופים בין מגמות וצוות בית הספר.',
  libraryFilterAll: 'כל המגמות',
  librarySignInNotice:
    'מוצגים כעת דגמי פתיחה בית-ספריים. התחברו עם חשבון המורה (Google) כדי לצפות ולשתף פרויקטים עם הצוות.',
  libraryLoadBtn: 'פתח ביועץ',
  libraryPdfBtn: 'PDF',
  libraryDeleteBtn: 'מחק',
  libraryStarterLabel: 'דגם מערכתי מאושר',
  librarySharedLabel: 'שיתוף צוות המורים',
  draftsTitle: 'הטיוטות השמורות שלי',
  draftsSubtitle: 'תוכניות שנשמרו בדפדפן זה לגישה מהירה וייצוא לקובץ PDF.',
  draftsEmpty: 'אין טיוטות שמורות עדיין. הפיקו תוכנית ולחצו על "שמור בטיוטות שלי".',
  draftLoadBtn: 'המשך עריכה',
  draftDeleteBtn: 'מחק',
  helpTitle: 'מדריך עזרה מהיר לצוות המורים · עמל נצרת',
  helpSubtitle:
    'הסבר קצר על השימוש ביועץ החכם, קיצורי מספרים בצ׳אט, וייצוא כל תוכנית לקובץ PDF מסודר.',
  helpHowItWorksTitle: 'איך בונים תוכנית פרויקט גמר ב-4 שלבים?',
  helpShorthandTitle: 'דוגמאות לקיצורי מספרים בצ׳אט',
  helpShorthandDesc:
    'אין צורך להקליד משפטים ארוכים. הזינו מספרי מגמה, רמה ושפה בצ׳אט או נסו אחת מהדוגמאות הבאות:',
  helpTryBtn: 'נסו דוגמה זו',
  helpTracksTitle: 'טבלת מספרי המגמות ומקצועות הליבה',
  helpPdfTitle: 'ייצוא קבוע לקובץ PDF והדפסה',
  helpPdfBody:
    'כפתור "ייצוא לקובץ PDF" זמין תמיד בסרגל הכלים העליון ובכל כרטיס בספרייה ובטיוטות. לחיצה עליו פותחת שמירה לקובץ PDF בפורמט A4 נקי עם כותרת עמל נצרת ומחוון הערכה.',
  helpBackAdvisorBtn: 'חזרה ליועץ החכם',
  blankWorksheetTitle: 'טופס תכנון פרויקט גמר (דף עבודה ריק)',
  blankWorksheetSubtitle: 'דף זה מיועד למילוי ידני או משותף עם התלמידים בסדנה.',
  vidsSectionTitle: '6. יצירת פרומפט לווידאו בתוכנת Google Vids (VIDS)',
  vidsSectionSubtitle:
    'הפקת פרומפט מוכן להדבקה ב-"Help me create" של Google Vids יחד עם תסריט סצנות וקריינות.',
  vidsStyleLabel: 'סגנון הווידאו',
  vidsStylePitch: 'הצגה לוועדת הערכה',
  vidsStyleProcess: 'תיעוד שלבי העבודה בסדנה',
  vidsStyleMarketing: 'סרטון שיווקי לפרויקט',
  vidsLangLabel: 'שפת הפרומפט ב-VIDS',
  vidsLangEn: 'English (מומלץ ל-VIDS)',
  vidsLangAr: 'ערבית',
  vidsLangHe: 'עברית',
  vidsGenerateBtn: 'צור פרומפט ל-VIDS',
  vidsGeneratingBtn: 'מכין פרומפט לווידאו...',
  vidsPromptBoxLabel: 'פרומפט מוכן להדבקה ב-Google Vids ("Help me create")',
  vidsCopyPromptBtn: 'העתק פרומפט VIDS',
  vidsStoryboardTitle: 'תכנון סצנות מוצע (Storyboard)',
  vidsVisualCueLabel: 'תיאור ויזואלי',
  vidsVoiceoverLabel: 'קריינות',
  vidsOnScreenLabel: 'טקסט על המסך',
  reqFileTitle: 'קובץ דרישות פרויקט למגמה (רשות — לא חובה)',
  reqFileUploadBtn: 'העלאת קובץ דרישות למגמה (רשות)',
  reqFileReplaceBtn: 'החלף קובץ',
  reqFileRemoveBtn: 'הסר',
  reqFileFormatsHint: 'רשות בלבד: ניתן ליצור תוכנית ישירות או לצרף PDF, תמונה או טקסט עד 4MB.',
  reqFileAttachedLabel: 'קובץ מצורף למגמה',
  reqFileSizeError: 'גודל הקובץ חורג מ-4MB. בחרו קובץ קטן יותר.',
  reqFileTypeError: 'סוג קובץ לא נתמך. העלו PDF, תמונה או קובץ טקסט.',
  errorTitle: 'לא ניתן להשלים את הבקשה',
  copyrightText: '© 2026 כל הזכויות שמורות למר פיאד מחאמיד · תיכון מקצועי עמל נצרת',
  contactEmailLabel: 'דוא״ל:',
};

export function getUiCopy(lang: UiLanguage): UiCopy {
  if (lang === 'he') return HE_COPY;
  if (lang === 'bilingual') {
    return {
      ...AR_COPY,
      brandTitle: 'עמל נצרת · مستشار مشاريع التخرج',
      navAdvisor: 'المستشار · היועץ',
      navLibrary: 'مكتبة المدرسة · הספרייה',
      navDrafts: 'مسوداتي · טיוטות',
      navHelp: 'مساعدة · עזרה',
      newProjectBtn: 'مشروع جديد · פרויקט חדש',
      exportPdfAlwaysBtn: 'إخراج PDF · ייצוא PDF',
      prevPageBtn: 'السابق · הקודם',
      nextPageBtn: 'التالي · הבא',
      heroTitle: 'تخطيط مشاريع التخرج · תכנון פרויקט גמר · עמל נצרת',
      generatePlanBtn: 'توليد الخطة · צור תוכנית',
      updateExistingPlanBtn: 'تحديث الخطة الحالية · עדכן תוכנית קיימת',
      generateNewPlanBtn: 'خطة جديدة من البداية · תוכנית חדשה מהתחלה',
      resetBuilderBtn: 'حذف والبدء من جديد · נקה והתחל מחדש',
      editPlanBtn: 'تعديل · עריכה',
      saveEditsBtn: 'حفظ التعديلات · שמור שינויים',
      cancelEditsBtn: 'إلغاء · ביטול',
      customRefinePlaceholder: 'اطلب تعديلاً على الخطة · בקשו שינוי בתוכנית...',
      customRefineBtn: 'تطبيق التعديل · החל שינוי',
      rubricWeightSumLabel: 'المجموع · סה״כ:',
      copyPlanBtn: 'نسخ · העתק',
      printPdfBtn: 'إخراج PDF · ייצוא PDF',
      saveDraftBtn: 'حفظ مسودة · שמור טיוטה',
      publishLibraryBtn: 'مشاركة بالمدرسة · שתף בספרייה',
      helpTitle: 'دليل المساعدة · מדריך עזרה · עמל נצרת',
      vidsSectionTitle: '6. برومبت فيديو Google Vids · פרומפט ל-VIDS',
      vidsGenerateBtn: 'توليد برومبت VIDS · צור פרומפט',
      vidsCopyPromptBtn: 'نسخ برومبت VIDS · העתק',
      reqFileTitle: 'ملف متطلبات التخصص (اختياري) · קובץ דרישות למגמה (רשות)',
      reqFileUploadBtn: 'رفع ملف متطلبات (اختياري) · העלאת קובץ (רשות)',
      reqFileFormatsHint:
        'اختياري وغير إجباري · רשות ולא חובה (PDF, PNG/JPG, TXT/MD/CSV, max 4MB).',
      copyrightText:
        '© 2026 جميع الحقوق محفوظة للأستاذ فياض محاميد · כל הזכויות שמורות לפיאד מחאמיד',
      contactEmailLabel: 'البريد الإلكتروني · דוא״ל:',
    };
  }
  return AR_COPY;
}

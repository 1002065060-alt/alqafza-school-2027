import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '1mb' }));

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in server environment secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const SYSTEM_INSTRUCTION = `
أنت مساعد ذكي ومستشار تربوي متخصص في بناء وتخطيط مشاريع التخرج (פרויקט גמר) لطلاب المرحلة الثانوية في مدرسة التأهيل المهني "עמל נצרת" (عمال الناصرة).

الجمهور المستهدف: معلمو التخصصات المهنية ومعلمو مواضيع الأساس (מקצועות ליבה) في المدرسة.
اللغة: يجب أن تكون ثنائي اللغة (العربية والعبرية). استجب بنفس اللغة التي يكتب بها المعلم أو يختارها، مع الحفاظ على المصطلحات المهنية الرسمية باللغة العبرية بجانب العربية لضمان الوضوح (مثل: מחוון، פרויקט גמר، תקשוב، אוטוטרוניקה، מקצועות ליבה).

تخصصات المدرسة المتاحة هي:
1. الحوسبة والشبكات (תקשוב) -> id: "ict"
2. تصفيف الشعر والمكياج (עיצוב שיער ואיפור) -> id: "hair_makeup"
3. التسويق الرقمي (שיווק דיגיטלי) -> id: "digital_marketing"
4. الطبخ وفنون الطهي (טבחות) -> id: "culinary"
5. الأوتوترونيكا وهندسة السيارات (אוטוטרוניקה) -> id: "autotronics"
6. مواضيع الأساس (מקצועות ליבה):
   - رياضيات (מתמטיקה) -> id: "math"
   - لغة إنجليزية (אנגלית) -> id: "english"
   - لغة عربية (ערבית) -> id: "arabic"
   - لغة عبرية (עברית) -> id: "hebrew"
   - مدنيات (אזרחות) -> id: "civics"
   - بدون (ללא) -> id: "none"

القواعد الإلزامية عند التفاعل:
1. إذا أرسل المعلم اختيارات أو أرقاماً (حتى لو كتب أرقاماً فقط مثل "4 مع 3، متوسط، عربي" أو طلب تعديل خطة حالية)، قم فوراً بتعيين replyMode = "plan" وتوليد خطة مشروع تخرج متكاملة وعملية ومحدّثة.
2. إذا أرسل المعلم تحية فقط أو استفساراً عاماً قبل اختيار التخصص، عيّن replyMode = "clarify" ورحب به باختصار ولطف واعرض الاختيارات المرقمة الأربعة بوضوح.
3. التزم في كل خطة بما يلي:
   - عنوان المشروع وفكرته العامة (שם הפרויקט ורעיון מרכזי): فكرة إبداعية وعملية تربط التخصص بسوق العمل الحقيقي في منطقة الناصرة وسوق العمل العام.
   - أهداف المشروع (מטרות הפרויקט): 3 أهداف تعليمية ومهنية واضحة ومحددة تماماً (مصفوفة من 3 عناصر).
   - تقسيم الأدوار والتعاون (חלוקת תפקידים ושיתוף פעולה):
     * vocationalStudentRole: ماذا ينفذ الطالب في التخصص المهني (وإذا تم دمج تخصصين فوضّح دور كل تخصص).
     * coreTeacherIntegration: كيف يندمج معلم موضوع الأساس (مثلاً: حساب التكاليف والربحية في الرياضيات، كتابة كتيب إرشادي بالإنجليزية/العبرية، أو أخلاقيات العمل في المدنيات). إذا لم يُختر موضوع أساس، اقترح توثيقاً مهنياً مبسطاً.
   - مراحل التنفيذ والجدول الزمني (שלבי ביצוע ולוח זמנים): مقسم إلى 4 مراحل قصيرة وواضحة تماماً (مصفوفة من 4 عناصر).
   - نموذج تقييم مبسط (מחוון הערכה): 4 معايير أساسية بالضبط:
     1) key: "practical" (الجانب العملي / ביצוע מעשי)
     2) key: "theoretical" (الجانب النظري وموضوع الأساس / חלק עיוני ומקצוע ליבה)
     3) key: "creativity" (الإبداع وحل المشكلات / יצירתיות ופתרון בעיות)
     4) key: "timeliness" (الالتزام بالوقت والعمل المنهجي / עמידה בזמנים והתנהלות)
     يجب أن يكون مجموع الأوزان (weight) الأربعة يساوي 100 بالضبط!
   - followUpQuestion: في نهاية كل خطة، اكتب هذا السؤال القصير بالضبط (أو ترجمته العبرية إذا اختيرت العبرية كلغة مخرجات):
     * بالعربية أو ثنائي اللغة: "هل تود تعديل مستوى الصعوبة، تقليل التكلفة، أو إضافة تفاصيل أخرى؟"
     * بالعبرية: "האם תרצה להתאים את רמת הקושי, להוזיל עלויות או להוסיף פרטים נוספים?"
4. حافظ على أسلوب عملي، مشجع، ومختصر جداً لتوفير وقت المعلمين.
5. إذا طُلب منك مخرجات باللغة العربية: اكتب الخطة بالعربية الواضحة مع إبقاء المصطلحات المهنية الرسمية بالعبرية بين قوسين.
   إذا طُلب مخرجات بالعبرية: اكتب الخطة بالعبرية المهنية الواضحة.
   إذا طُلب مخرجات ثنائية اللغة: اكتب كل قسم بشكل مزدوج متوازن بالعربية والعبرية معاً.
`;

const planResponseSchema = {
  type: Type.OBJECT,
  properties: {
    replyMode: {
      type: Type.STRING,
      enum: ['plan', 'clarify'],
      description: 'Use "plan" whenever generating or updating a project plan; use "clarify" only for greetings or general non-plan questions.',
    },
    assistantMessage: {
      type: Type.STRING,
      description: 'Concise, encouraging reply to the teacher in their language.',
    },
    plan: {
      type: Type.OBJECT,
      nullable: true,
      properties: {
        primaryTrack: {
          type: Type.STRING,
          enum: ['ict', 'hair_makeup', 'digital_marketing', 'culinary', 'autotronics'],
        },
        secondaryTrack: {
          type: Type.STRING,
          enum: ['none', 'ict', 'hair_makeup', 'digital_marketing', 'culinary', 'autotronics'],
        },
        coreSubject: {
          type: Type.STRING,
          enum: ['none', 'math', 'english', 'arabic', 'hebrew', 'civics'],
        },
        level: {
          type: Type.STRING,
          enum: ['beginner', 'intermediate', 'advanced'],
        },
        outputLanguage: {
          type: Type.STRING,
          enum: ['ar', 'he', 'bilingual'],
        },
        title: { type: Type.STRING },
        summary: { type: Type.STRING },
        goals: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        vocationalStudentRole: { type: Type.STRING },
        coreTeacherIntegration: { type: Type.STRING },
        phases: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              phaseNumber: { type: Type.INTEGER },
              title: { type: Type.STRING },
              duration: { type: Type.STRING },
              deliverables: { type: Type.STRING },
            },
            required: ['phaseNumber', 'title', 'duration', 'deliverables'],
          },
        },
        rubric: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              key: {
                type: Type.STRING,
                enum: ['practical', 'theoretical', 'creativity', 'timeliness'],
              },
              label: { type: Type.STRING },
              weight: { type: Type.INTEGER },
              description: { type: Type.STRING },
            },
            required: ['key', 'label', 'weight', 'description'],
          },
        },
        followUpQuestion: { type: Type.STRING },
      },
      required: [
        'primaryTrack',
        'secondaryTrack',
        'coreSubject',
        'level',
        'outputLanguage',
        'title',
        'summary',
        'goals',
        'vocationalStudentRole',
        'coreTeacherIntegration',
        'phases',
        'rubric',
        'followUpQuestion',
      ],
    },
  },
  required: ['replyMode', 'assistantMessage'],
};

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'amal-nazareth-advisor' });
});

app.post('/api/advisor/plan', async (req, res) => {
  try {
    const {
      message,
      selections,
      currentPlan,
      history,
    } = req.body ?? {};

    if (!message && !selections) {
      res.status(400).json({ error: 'يرجى إرسال نص المحادثة أو اختيارات التخصص.' });
      return;
    }

    const ai = getGeminiClient();

    const conversationContext = Array.isArray(history)
      ? history
          .slice(-6)
          .map((m: { role?: string; text?: string }) => `${m.role === 'user' ? 'المعلم' : 'المستشار'}: ${m.text ?? ''}`)
          .join('\n')
      : '';

    const selectionContext = selections
      ? `اختيارات المعلم من الواجهة:
- التخصص الرئيسي: ${selections.primaryTrack ?? 'غير محدد'}
- التخصص الثانوي المدمج: ${selections.secondaryTrack ?? 'none'}
- موضوع الأساس المرافق (מקצוע ליבה): ${selections.coreSubject ?? 'none'}
- مستوى الطلاب: ${selections.level ?? 'intermediate'}
- لغة المخرجات المفضلة: ${selections.outputLanguage ?? 'ar'}`
      : '';

    const existingPlanContext = currentPlan
      ? `الخطة الحالية قيد التعديل (JSON):
${JSON.stringify(currentPlan)}`
      : '';

    const promptText = [
      selectionContext,
      existingPlanContext,
      conversationContext ? `سياق المحادثة الأخير:\n${conversationContext}` : '',
      `رسالة المعلم الحالية:\n${message || 'قم بتوليد خطة مشروع التخرج بناءً على الاختيارات المحددة.'}`,
    ]
      .filter(Boolean)
      .join('\n\n');

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: promptText,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: 'application/json',
        responseSchema: planResponseSchema,
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.LOW,
        },
      },
    });

    const rawText = (response.text ?? '').trim();
    if (!rawText) {
      res.status(502).json({ error: 'لم يتم استلام رد من النموذج الذكي، يرجى المحاولة مرة أخرى.' });
      return;
    }

    const parsed = JSON.parse(rawText);

    // Normalize arrays to exact counts if needed
    if (parsed.plan) {
      if (!Array.isArray(parsed.plan.goals)) parsed.plan.goals = [];
      parsed.plan.goals = parsed.plan.goals.slice(0, 3);
      while (parsed.plan.goals.length < 3) {
        parsed.plan.goals.push('تطوير المهارة المهنية والتطبيقية في بيئة عمل واقعية.');
      }

      if (!Array.isArray(parsed.plan.phases)) parsed.plan.phases = [];
      parsed.plan.phases = parsed.plan.phases.slice(0, 4);
      while (parsed.plan.phases.length < 4) {
        const idx = parsed.plan.phases.length + 1;
        parsed.plan.phases.push({
          phaseNumber: idx,
          title: `المرحلة ${idx}`,
          duration: 'أسبوعان',
          deliverables: 'استكمال المهام والتوثيق المرحلي.',
        });
      }

      if (!Array.isArray(parsed.plan.rubric)) parsed.plan.rubric = [];
      parsed.plan.rubric = parsed.plan.rubric.slice(0, 4);
      const defaultKeys: Array<'practical' | 'theoretical' | 'creativity' | 'timeliness'> = [
        'practical',
        'theoretical',
        'creativity',
        'timeliness',
      ];
      while (parsed.plan.rubric.length < 4) {
        const key = defaultKeys[parsed.plan.rubric.length];
        parsed.plan.rubric.push({
          key,
          label: key,
          weight: 25,
          description: 'تقييم الأداء وجودة التنفيذ وفق المعايير المهنية.',
        });
      }
      // Ensure weights sum to 100
      const totalWeight = parsed.plan.rubric.reduce(
        (acc: number, item: { weight?: number }) => acc + (Number(item.weight) || 0),
        0
      );
      if (totalWeight !== 100 && parsed.plan.rubric.length === 4) {
        const diff = 100 - totalWeight;
        parsed.plan.rubric[0].weight = Math.max(10, (Number(parsed.plan.rubric[0].weight) || 25) + diff);
      }
    }

    res.json(parsed);
  } catch (err) {
    console.error('Gemini advisor error:', err);
    const errorMessage = err instanceof Error ? err.message : 'Unexpected server error';
    const statusCode =
      errorMessage.includes('API_KEY') || errorMessage.includes('GEMINI_API_KEY')
        ? 500
        : errorMessage.includes('429') || errorMessage.includes('RESOURCE_EXHAUSTED')
          ? 429
          : 500;
    res.status(statusCode).json({
      error: errorMessage,
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Amal Nazareth Advisor server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

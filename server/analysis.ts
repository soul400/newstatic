// محرك التحليل المحلي للأخطاء الإملائية والنحوية

// قائمة بالأخطاء الإملائية الشائعة في العربية
const commonSpellingErrors: Record<string, string> = {
  "إالى": "إلى",
  "الى": "إلى",
  "علي": "على",
  "فى": "في",
  "ولاكن": "ولكن",
  "لاكن": "لكن",
  "هاذا": "هذا",
  "هذة": "هذه",
  "الاسلام": "الإسلام",
  "ابن": "ابن",
  "اين": "أين",
  "متى": "متى",
  "كيف": "كيف",
  "لماذا": "لماذا",
  "الاول": "الأول",
  "الاخير": "الآخير",
  "الاسم": "الاسم",
};

// كلمات تحتاج همزة قطع
const hamzaPatterns = [
  /\bإالى/g,
  /\bالى\b/g,
  /\bاسم\b/g,
  /\bاول\b/g,
  /\bاخير\b/g,
];

// أنماط الأخطاء النحوية الشائعة
const grammarPatterns = [
  { pattern: /\bعلي\b/g, suggestion: "على" },
  { pattern: /\bفى\b/g, suggestion: "في" },
  { pattern: /\bولاكن\b/g, suggestion: "ولكن" },
  { pattern: /\bلاكن\b/g, suggestion: "لكن" },
  { pattern: /\bهاذا\b/g, suggestion: "هذا" },
  { pattern: /\bهذة\b/g, suggestion: "هذه" },
];

// التحقق من التاء المربوطة والهاء
const taPatterns = [
  { pattern: /ه\s/g, shouldBe: "ة " }, // تاء مربوطة في نهاية الكلمة
];

export interface SpellingAnalysis {
  hasErrors: boolean;
  errors: string[];
  suggestions: Array<{
    word: string;
    suggestion: string;
    position: number;
  }>;
}

/**
 * تحليل النص للكشف عن الأخطاء الإملائية
 */
export function analyzeSpelling(text: string): SpellingAnalysis {
  const errors: string[] = [];
  const suggestions: Array<{ word: string; suggestion: string; position: number }> = [];

  if (!text || text.trim().length === 0) {
    return { hasErrors: false, errors: [], suggestions: [] };
  }

  const words = text.split(/\s+/);

  // فحص الأخطاء الإملائية الشائعة
  words.forEach((word, index) => {
    const cleanWord = word.trim();
    if (commonSpellingErrors[cleanWord]) {
      errors.push(`خطأ إملائي: "${cleanWord}" يجب أن تكون "${commonSpellingErrors[cleanWord]}"`);
      suggestions.push({
        word: cleanWord,
        suggestion: commonSpellingErrors[cleanWord],
        position: index,
      });
    }
  });

  // فحص أنماط الأخطاء النحوية
  grammarPatterns.forEach(({ pattern, suggestion }) => {
    if (pattern.test(text)) {
      const matches = text.match(pattern);
      if (matches) {
        matches.forEach((match) => {
          if (!errors.includes(`خطأ نحوي: "${match}" يجب أن تكون "${suggestion}"`)) {
            errors.push(`خطأ نحوي: "${match}" يجب أن تكون "${suggestion}"`);
          }
        });
      }
    }
  });

  // فحص الهمزات
  hamzaPatterns.forEach((pattern) => {
    if (pattern.test(text)) {
      errors.push("قد يكون هناك خطأ في استخدام الهمزة");
    }
  });

  // فحص الأرقام العربية مقابل الإنجليزية
  if (/[0-9]/.test(text)) {
    const hasArabicNumbers = /[٠-٩]/.test(text);
    const hasEnglishNumbers = /[0-9]/.test(text);
    if (hasArabicNumbers && hasEnglishNumbers) {
      errors.push("تحذير: استخدام مختلط للأرقام العربية والإنجليزية");
    }
  }

  return {
    hasErrors: errors.length > 0,
    errors,
    suggestions,
  };
}

/**
 * تحليل توازن الأسئلة بين المستويات
 */
export function analyzeLevelBalance(level300: number, level600: number, level900: number): {
  isBalanced: boolean;
  message?: string;
  severity: "low" | "medium" | "high";
} {
  const max = Math.max(level300, level600, level900);
  const min = Math.min(level300, level600, level900);
  const difference = max - min;

  if (difference <= 5) {
    return { isBalanced: true, severity: "low" };
  } else if (difference <= 10) {
    return {
      isBalanced: false,
      message: `فرق ${difference} سؤال بين أعلى وأقل مستوى`,
      severity: "medium",
    };
  } else {
    return {
      isBalanced: false,
      message: `فرق كبير (${difference} سؤال) بين أعلى وأقل مستوى`,
      severity: "high",
    };
  }
}

/**
 * التحقق من تاريخ آخر تحديث
 */
export function checkLastUpdate(lastUpdated: string): {
  isOutdated: boolean;
  daysSinceUpdate: number;
  severity: "low" | "medium" | "high";
} {
  const lastUpdateDate = new Date(lastUpdated);
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - lastUpdateDate.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays <= 30) {
    return { isOutdated: false, daysSinceUpdate: diffDays, severity: "low" };
  } else if (diffDays <= 60) {
    return { isOutdated: true, daysSinceUpdate: diffDays, severity: "medium" };
  } else {
    return { isOutdated: true, daysSinceUpdate: diffDays, severity: "high" };
  }
}

/**
 * تحليل شامل للفئة وإنشاء التنبيهات
 */
export function analyzeCategory(category: {
  id: string;
  name: string;
  level300Count: number;
  level600Count: number;
  level900Count: number;
  lastUpdated: string;
}) {
  const alerts: Array<{
    type: string;
    severity: "low" | "medium" | "high" | "critical";
    message: string;
    details?: string;
  }> = [];

  // فحص توازن المستويات
  const balanceAnalysis = analyzeLevelBalance(
    category.level300Count,
    category.level600Count,
    category.level900Count
  );

  if (!balanceAnalysis.isBalanced) {
    alerts.push({
      type: "level_imbalance",
      severity: balanceAnalysis.severity,
      message: balanceAnalysis.message || "عدم توازن بين المستويات",
      details: `مستوى 300: ${category.level300Count}, مستوى 600: ${category.level600Count}, مستوى 900: ${category.level900Count}`,
    });
  }

  // فحص آخر تحديث
  const updateAnalysis = checkLastUpdate(category.lastUpdated);
  if (updateAnalysis.isOutdated) {
    alerts.push({
      type: "outdated",
      severity: updateAnalysis.severity,
      message: `لم يتم تحديث الفئة منذ ${updateAnalysis.daysSinceUpdate} يوم`,
      details: `آخر تحديث كان في ${new Date(category.lastUpdated).toLocaleDateString("ar-EG")}`,
    });
  }

  return alerts;
}

/**
 * تحليل الأسئلة للكشف عن الأخطاء
 */
export function analyzeQuestions(questions: Array<{ text: string; answer: string }>) {
  let totalErrors = 0;
  const errorDetails: string[] = [];

  questions.forEach((question, index) => {
    const questionAnalysis = analyzeSpelling(question.text);
    const answerAnalysis = analyzeSpelling(question.answer);

    if (questionAnalysis.hasErrors) {
      totalErrors += questionAnalysis.errors.length;
      errorDetails.push(`السؤال ${index + 1}: ${questionAnalysis.errors.join(", ")}`);
    }

    if (answerAnalysis.hasErrors) {
      totalErrors += answerAnalysis.errors.length;
      errorDetails.push(`الإجابة ${index + 1}: ${answerAnalysis.errors.join(", ")}`);
    }
  });

  return {
    totalErrors,
    errorDetails,
    severity: totalErrors === 0 ? "low" : totalErrors <= 3 ? "medium" : totalErrors <= 8 ? "high" : "critical",
  };
}

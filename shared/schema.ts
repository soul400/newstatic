import { z } from "zod";
import { createInsertSchema } from "drizzle-zod";

// تعريف مستويات الأسئلة
export const QUESTION_LEVELS = [300, 600, 900] as const;
export type QuestionLevel = typeof QUESTION_LEVELS[number];

// تعريف أنواع التنبيهات
export const ALERT_TYPES = {
  SPELLING_ERROR: "spelling_error",
  LEVEL_IMBALANCE: "level_imbalance",
  OUTDATED: "outdated",
  WRONG_ANSWER: "wrong_answer",
} as const;

export const ALERT_SEVERITY = {
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
  CRITICAL: "critical",
} as const;

// نموذج السؤال
export const questionSchema = z.object({
  id: z.string(),
  categoryId: z.string(),
  text: z.string().min(1, "نص السؤال مطلوب"),
  answer: z.string().min(1, "الإجابة مطلوبة"),
  level: z.enum(["300", "600", "900"]),
  isFree: z.boolean().default(false),
  spellingErrors: z.array(z.string()).default([]),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type Question = z.infer<typeof questionSchema>;

export const insertQuestionSchema = questionSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  spellingErrors: true,
});

export type InsertQuestion = z.infer<typeof insertQuestionSchema>;

// نموذج الفئة
export const categorySchema = z.object({
  id: z.string(),
  name: z.string().min(1, "اسم الفئة مطلوب"),
  totalQuestions: z.number().default(0),
  level300Count: z.number().default(0),
  level600Count: z.number().default(0),
  level900Count: z.number().default(0),
  freeQuestionsCount: z.number().default(0),
  lastUpdated: z.string(),
  createdAt: z.string(),
});

export type Category = z.infer<typeof categorySchema>;

export const insertCategorySchema = categorySchema.omit({
  id: true,
  totalQuestions: true,
  level300Count: true,
  level600Count: true,
  level900Count: true,
  freeQuestionsCount: true,
  lastUpdated: true,
  createdAt: true,
});

export type InsertCategory = z.infer<typeof insertCategorySchema>;

// نموذج التنبيه
export const alertSchema = z.object({
  id: z.string(),
  categoryId: z.string(),
  categoryName: z.string(),
  type: z.enum([
    ALERT_TYPES.SPELLING_ERROR,
    ALERT_TYPES.LEVEL_IMBALANCE,
    ALERT_TYPES.OUTDATED,
    ALERT_TYPES.WRONG_ANSWER,
  ]),
  severity: z.enum([
    ALERT_SEVERITY.LOW,
    ALERT_SEVERITY.MEDIUM,
    ALERT_SEVERITY.HIGH,
    ALERT_SEVERITY.CRITICAL,
  ]),
  message: z.string(),
  details: z.string().optional(),
  createdAt: z.string(),
  isRead: z.boolean().default(false),
});

export type Alert = z.infer<typeof alertSchema>;

export const insertAlertSchema = alertSchema.omit({
  id: true,
  createdAt: true,
  isRead: true,
});

export type InsertAlert = z.infer<typeof insertAlertSchema>;

// نموذج إحصائيات الفئة
export const categoryStatsSchema = z.object({
  totalCategories: z.number(),
  totalQuestions: z.number(),
  avgLevel300: z.number(),
  avgLevel600: z.number(),
  avgLevel900: z.number(),
  freeQuestionsPercentage: z.number(),
  topCategory: z.object({
    name: z.string(),
    count: z.number(),
  }).optional(),
  bottomCategory: z.object({
    name: z.string(),
    count: z.number(),
  }).optional(),
});

export type CategoryStats = z.infer<typeof categoryStatsSchema>;

// نموذج ملف Excel/CSV المرفوع
export const uploadedFileSchema = z.object({
  categoryId: z.string(),
  fileName: z.string(),
  fileType: z.enum(["excel", "csv"]),
  questionsCount: z.number(),
  processedAt: z.string(),
});

export type UploadedFile = z.infer<typeof uploadedFileSchema>;

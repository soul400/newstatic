import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertCategorySchema, insertQuestionSchema, insertAlertSchema } from "@shared/schema";
import { analyzeSpelling, analyzeCategory, analyzeQuestions } from "./analysis";
import { parseExcelFile, convertToInsertQuestions } from "./excel-processor";
import multer from "multer";

// إعداد multer لرفع الملفات
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "text/csv",
    ];
    if (allowedTypes.includes(file.mimetype) || file.originalname.match(/\.(xlsx|xls|csv)$/)) {
      cb(null, true);
    } else {
      cb(new Error("يرجى رفع ملف Excel أو CSV فقط"));
    }
  },
});

export function registerRoutes(app: Express): Server {
  // ==================== Categories ====================

  // الحصول على جميع الفئات
  app.get("/api/categories", async (req: Request, res: Response) => {
    try {
      const categories = await storage.getAllCategories();
      res.json(categories);
    } catch (error) {
      res.status(500).json({ error: "خطأ في استرجاع الفئات" });
    }
  });

  // الحصول على فئة بواسطة ID
  app.get("/api/categories/:id", async (req: Request, res: Response) => {
    try {
      const category = await storage.getCategoryById(req.params.id);
      if (!category) {
        return res.status(404).json({ error: "الفئة غير موجودة" });
      }
      res.json(category);
    } catch (error) {
      res.status(500).json({ error: "خطأ في استرجاع الفئة" });
    }
  });

  // إنشاء فئة جديدة
  app.post("/api/categories", async (req: Request, res: Response) => {
    try {
      const validatedData = insertCategorySchema.parse(req.body);
      const category = await storage.createCategory(validatedData);
      res.status(201).json(category);
    } catch (error) {
      res.status(400).json({ error: "بيانات غير صالحة" });
    }
  });

  // تحديث فئة
  app.patch("/api/categories/:id", async (req: Request, res: Response) => {
    try {
      const category = await storage.updateCategory(req.params.id, req.body);
      if (!category) {
        return res.status(404).json({ error: "الفئة غير موجودة" });
      }
      res.json(category);
    } catch (error) {
      res.status(400).json({ error: "خطأ في تحديث الفئة" });
    }
  });

  // حذف فئة
  app.delete("/api/categories/:id", async (req: Request, res: Response) => {
    try {
      const deleted = await storage.deleteCategory(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "الفئة غير موجودة" });
      }
      res.json({ message: "تم حذف الفئة بنجاح" });
    } catch (error) {
      res.status(500).json({ error: "خطأ في حذف الفئة" });
    }
  });

  // ==================== Questions ====================

  // الحصول على جميع الأسئلة
  app.get("/api/questions", async (req: Request, res: Response) => {
    try {
      const categoryId = req.query.categoryId as string | undefined;
      const questions = categoryId
        ? await storage.getQuestionsByCategory(categoryId)
        : await storage.getAllQuestions();
      res.json(questions);
    } catch (error) {
      res.status(500).json({ error: "خطأ في استرجاع الأسئلة" });
    }
  });

  // الحصول على سؤال بواسطة ID
  app.get("/api/questions/:id", async (req: Request, res: Response) => {
    try {
      const question = await storage.getQuestionById(req.params.id);
      if (!question) {
        return res.status(404).json({ error: "السؤال غير موجود" });
      }
      res.json(question);
    } catch (error) {
      res.status(500).json({ error: "خطأ في استرجاع السؤال" });
    }
  });

  // إنشاء سؤال جديد
  app.post("/api/questions", async (req: Request, res: Response) => {
    try {
      const validatedData = insertQuestionSchema.parse(req.body);

      // تحليل الأخطاء الإملائية
      const spellingAnalysis = analyzeSpelling(validatedData.text);
      const answerAnalysis = analyzeSpelling(validatedData.answer);

      const question = await storage.createQuestion(validatedData);

      // إنشاء تنبيه إذا كانت هناك أخطاء
      if (spellingAnalysis.hasErrors || answerAnalysis.hasErrors) {
        const category = await storage.getCategoryById(validatedData.categoryId);
        if (category) {
          await storage.createAlert({
            categoryId: category.id,
            categoryName: category.name,
            type: "spelling_error",
            severity: "medium",
            message: "تم اكتشاف أخطاء إملائية في سؤال جديد",
            details: [...spellingAnalysis.errors, ...answerAnalysis.errors].join(", "),
          });
        }
      }

      res.status(201).json(question);
    } catch (error) {
      res.status(400).json({ error: "بيانات غير صالحة" });
    }
  });

  // تحديث سؤال
  app.patch("/api/questions/:id", async (req: Request, res: Response) => {
    try {
      const question = await storage.updateQuestion(req.params.id, req.body);
      if (!question) {
        return res.status(404).json({ error: "السؤال غير موجود" });
      }
      res.json(question);
    } catch (error) {
      res.status(400).json({ error: "خطأ في تحديث السؤال" });
    }
  });

  // حذف سؤال
  app.delete("/api/questions/:id", async (req: Request, res: Response) => {
    try {
      const deleted = await storage.deleteQuestion(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "السؤال غير موجود" });
      }
      res.json({ message: "تم حذف السؤال بنجاح" });
    } catch (error) {
      res.status(500).json({ error: "خطأ في حذف السؤال" });
    }
  });

  // رفع ملف Excel/CSV
  app.post(
    "/api/questions/upload",
    upload.single("file"),
    async (req: Request, res: Response) => {
      try {
        if (!req.file) {
          return res.status(400).json({ error: "لم يتم رفع أي ملف" });
        }

        const categoryId = req.body.categoryId as string;
        if (!categoryId) {
          return res.status(400).json({ error: "يجب تحديد الفئة" });
        }

        const category = await storage.getCategoryById(categoryId);
        if (!category) {
          return res.status(404).json({ error: "الفئة غير موجودة" });
        }

        // معالجة الملف
        const parseResult = await parseExcelFile(req.file.buffer, req.file.originalname);

        if (!parseResult.success) {
          return res.status(400).json({
            error: "فشل في معالجة الملف",
            details: parseResult.errors,
            warnings: parseResult.warnings,
          });
        }

        // تحويل الأسئلة وإضافتها
        const insertQuestions = convertToInsertQuestions(parseResult.questions, categoryId);
        const questions = await storage.createQuestions(insertQuestions);

        // تحليل الأسئلة للكشف عن الأخطاء
        const analysisResult = analyzeQuestions(
          parseResult.questions.map((q) => ({ text: q.text, answer: q.answer }))
        );

        // إنشاء تنبيه إذا كانت هناك أخطاء
        if (analysisResult.totalErrors > 0) {
          await storage.createAlert({
            categoryId: category.id,
            categoryName: category.name,
            type: "spelling_error",
            severity: analysisResult.severity as "low" | "medium" | "high" | "critical",
            message: `تم اكتشاف ${analysisResult.totalErrors} خطأ إملائي في الملف المرفوع`,
            details: analysisResult.errorDetails.slice(0, 5).join("\n"),
          });
        }

        // تحليل الفئة للتحقق من التوازن
        const updatedCategory = await storage.getCategoryById(categoryId);
        if (updatedCategory) {
          const categoryAlerts = analyzeCategory(updatedCategory);
          for (const alert of categoryAlerts) {
            await storage.createAlert({
              categoryId: updatedCategory.id,
              categoryName: updatedCategory.name,
              type: alert.type as any,
              severity: alert.severity,
              message: alert.message,
              details: alert.details,
            });
          }
        }

        res.status(201).json({
          message: "تم رفع الملف وإضافة الأسئلة بنجاح",
          questionsCount: questions.length,
          warnings: parseResult.warnings,
          analysis: {
            totalErrors: analysisResult.totalErrors,
            hasErrors: analysisResult.totalErrors > 0,
          },
        });
      } catch (error) {
        console.error("Error uploading file:", error);
        res.status(500).json({ error: "خطأ في رفع الملف" });
      }
    }
  );

  // ==================== Alerts ====================

  // الحصول على جميع التنبيهات
  app.get("/api/alerts", async (req: Request, res: Response) => {
    try {
      const categoryId = req.query.categoryId as string | undefined;
      const alerts = categoryId
        ? await storage.getAlertsByCategory(categoryId)
        : await storage.getAllAlerts();
      res.json(alerts);
    } catch (error) {
      res.status(500).json({ error: "خطأ في استرجاع التنبيهات" });
    }
  });

  // تحديد تنبيه كمقروء
  app.patch("/api/alerts/:id/read", async (req: Request, res: Response) => {
    try {
      const success = await storage.markAlertAsRead(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "التنبيه غير موجود" });
      }
      res.json({ message: "تم تحديد التنبيه كمقروء" });
    } catch (error) {
      res.status(500).json({ error: "خطأ في تحديث التنبيه" });
    }
  });

  // تحديد جميع التنبيهات كمقروءة
  app.patch("/api/alerts/read-all", async (req: Request, res: Response) => {
    try {
      await storage.markAllAlertsAsRead();
      res.json({ message: "تم تحديد جميع التنبيهات كمقروءة" });
    } catch (error) {
      res.status(500).json({ error: "خطأ في تحديث التنبيهات" });
    }
  });

  // حذف تنبيه
  app.delete("/api/alerts/:id", async (req: Request, res: Response) => {
    try {
      const deleted = await storage.deleteAlert(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "التنبيه غير موجود" });
      }
      res.json({ message: "تم حذف التنبيه بنجاح" });
    } catch (error) {
      res.status(500).json({ error: "خطأ في حذف التنبيه" });
    }
  });

  // ==================== Stats ====================

  // الحصول على إحصائيات عامة
  app.get("/api/stats", async (req: Request, res: Response) => {
    try {
      const stats = await storage.getCategoryStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "خطأ في استرجاع الإحصائيات" });
    }
  });

  // تحليل فئة معينة
  app.post("/api/categories/:id/analyze", async (req: Request, res: Response) => {
    try {
      const category = await storage.getCategoryById(req.params.id);
      if (!category) {
        return res.status(404).json({ error: "الفئة غير موجودة" });
      }

      const alerts = analyzeCategory(category);

      // إنشاء التنبيهات
      for (const alert of alerts) {
        await storage.createAlert({
          categoryId: category.id,
          categoryName: category.name,
          type: alert.type as any,
          severity: alert.severity,
          message: alert.message,
          details: alert.details,
        });
      }

      res.json({
        message: "تم تحليل الفئة بنجاح",
        alertsCreated: alerts.length,
        alerts,
      });
    } catch (error) {
      res.status(500).json({ error: "خطأ في تحليل الفئة" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

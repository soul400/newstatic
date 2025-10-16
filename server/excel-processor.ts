import * as XLSX from "xlsx";
import type { InsertQuestion } from "@shared/schema";

export interface ParsedQuestion {
  text: string;
  answer: string;
  level: "300" | "600" | "900";
  isFree: boolean;
}

export interface ExcelParseResult {
  success: boolean;
  questions: ParsedQuestion[];
  errors: string[];
  warnings: string[];
}

/**
 * معالجة ملف Excel/CSV وتحويله إلى أسئلة
 */
export async function parseExcelFile(
  fileBuffer: Buffer,
  fileName: string
): Promise<ExcelParseResult> {
  const errors: string[] = [];
  const warnings: string[] = [];
  const questions: ParsedQuestion[] = [];

  try {
    // قراءة الملف
    const workbook = XLSX.read(fileBuffer, { type: "buffer" });

    // الحصول على أول ورقة عمل
    const sheetName = workbook.SheetNames[0];
    if (!sheetName) {
      return {
        success: false,
        questions: [],
        errors: ["الملف فارغ أو لا يحتوي على ورقة عمل"],
        warnings: [],
      };
    }

    const worksheet = workbook.Sheets[sheetName];

    // تحويل ورقة العمل إلى JSON
    const data = XLSX.utils.sheet_to_json<any>(worksheet, { header: 1 });

    if (data.length === 0) {
      return {
        success: false,
        questions: [],
        errors: ["ورقة العمل فارغة"],
        warnings: [],
      };
    }

    // التحقق من وجود رأس الجدول (اختياري)
    let startRow = 0;
    const firstRow = data[0] as any[];

    // إذا كان الصف الأول يحتوي على نصوص مثل "السؤال" أو "Question"، نتخطاه
    if (
      firstRow &&
      firstRow.some(
        (cell) =>
          typeof cell === "string" &&
          (cell.includes("سؤال") ||
            cell.toLowerCase().includes("question") ||
            cell.includes("إجابة") ||
            cell.toLowerCase().includes("answer"))
      )
    ) {
      startRow = 1;
      warnings.push("تم تخطي صف الرأس");
    }

    // معالجة كل صف
    for (let i = startRow; i < data.length; i++) {
      const row = data[i] as any[];

      // تخطي الصفوف الفارغة
      if (!row || row.every((cell) => !cell || cell.toString().trim() === "")) {
        continue;
      }

      // التحقق من وجود 4 أعمدة على الأقل
      if (row.length < 3) {
        warnings.push(`الصف ${i + 1}: عدد الأعمدة غير كافٍ (يجب أن يكون 3 على الأقل)`);
        continue;
      }

      const questionText = row[0]?.toString().trim();
      const answer = row[1]?.toString().trim();
      const levelStr = row[2]?.toString().trim();
      const isFreeStr = row[3]?.toString().trim().toLowerCase();

      // التحقق من القيم المطلوبة
      if (!questionText) {
        warnings.push(`الصف ${i + 1}: نص السؤال فارغ`);
        continue;
      }

      if (!answer) {
        warnings.push(`الصف ${i + 1}: الإجابة فارغة`);
        continue;
      }

      if (!levelStr) {
        warnings.push(`الصف ${i + 1}: المستوى فارغ`);
        continue;
      }

      // التحقق من صحة المستوى
      let level: "300" | "600" | "900";
      if (levelStr === "300" || levelStr === "٣٠٠") {
        level = "300";
      } else if (levelStr === "600" || levelStr === "٦٠٠") {
        level = "600";
      } else if (levelStr === "900" || levelStr === "٩٠٠") {
        level = "900";
      } else {
        warnings.push(
          `الصف ${i + 1}: المستوى غير صحيح (${levelStr})، يجب أن يكون 300، 600، أو 900`
        );
        continue;
      }

      // تحديد ما إذا كان السؤال مجاني
      let isFree = false;
      if (isFreeStr) {
        isFree =
          isFreeStr === "نعم" ||
          isFreeStr === "yes" ||
          isFreeStr === "1" ||
          isFreeStr === "true" ||
          isFreeStr === "صح";
      }

      questions.push({
        text: questionText,
        answer,
        level,
        isFree,
      });
    }

    if (questions.length === 0) {
      return {
        success: false,
        questions: [],
        errors: ["لم يتم العثور على أي أسئلة صالحة في الملف"],
        warnings,
      };
    }

    return {
      success: true,
      questions,
      errors,
      warnings,
    };
  } catch (error) {
    return {
      success: false,
      questions: [],
      errors: [`خطأ في معالجة الملف: ${error instanceof Error ? error.message : "خطأ غير معروف"}`],
      warnings,
    };
  }
}

/**
 * تحويل الأسئلة المستخرجة إلى نموذج الإدراج
 */
export function convertToInsertQuestions(
  parsedQuestions: ParsedQuestion[],
  categoryId: string
): InsertQuestion[] {
  return parsedQuestions.map((pq) => ({
    categoryId,
    text: pq.text,
    answer: pq.answer,
    level: pq.level,
    isFree: pq.isFree,
  }));
}

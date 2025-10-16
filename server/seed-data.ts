import { storage } from "./storage";

/**
 * إضافة بيانات تجريبية أولية عند بدء التشغيل
 */
export async function seedInitialData() {
  try {
    // التحقق إذا كانت البيانات موجودة بالفعل
    const existingCategories = await storage.getAllCategories();
    if (existingCategories.length > 0) {
      console.log("✓ البيانات موجودة بالفعل، تخطي إضافة البيانات التجريبية");
      return;
    }

    console.log("⚙ إضافة بيانات تجريبية أولية...");

    // إنشاء فئات تجريبية
    const categories = [
      { name: "التاريخ الإسلامي" },
      { name: "الجغرافيا العربية" },
      { name: "العلوم والطبيعة" },
    ];

    const createdCategories = await Promise.all(
      categories.map((cat) => storage.createCategory(cat))
    );

    // إضافة أسئلة تجريبية لكل فئة
    const sampleQuestions = [
      // التاريخ الإسلامي
      {
        categoryId: createdCategories[0].id,
        text: "في أي عام هجري فُتحت مكة المكرمة؟",
        answer: "8 هجرية",
        level: "300" as const,
        isFree: false,
      },
      {
        categoryId: createdCategories[0].id,
        text: "من هو أول خليفة راشد بعد وفاة النبي محمد صلى الله عليه وسلم؟",
        answer: "أبو بكر الصديق",
        level: "300" as const,
        isFree: true,
      },
      {
        categoryId: createdCategories[0].id,
        text: "متى بدأت الدولة الأموية في الأندلس؟",
        answer: "138 هجرية",
        level: "600" as const,
        isFree: false,
      },
      {
        categoryId: createdCategories[0].id,
        text: "من هو القائد المسلم الذي فتح القسطنطينية؟",
        answer: "محمد الفاتح",
        level: "900" as const,
        isFree: false,
      },

      // الجغرافيا العربية
      {
        categoryId: createdCategories[1].id,
        text: "ما هي عاصمة المملكة العربية السعودية؟",
        answer: "الرياض",
        level: "300" as const,
        isFree: true,
      },
      {
        categoryId: createdCategories[1].id,
        text: "أين يقع جبل طارق؟",
        answer: "مضيق جبل طارق بين المغرب وإسبانيا",
        level: "600" as const,
        isFree: false,
      },
      {
        categoryId: createdCategories[1].id,
        text: "ما هو أطول نهر في الوطن العربي؟",
        answer: "نهر النيل",
        level: "300" as const,
        isFree: false,
      },

      // العلوم والطبيعة
      {
        categoryId: createdCategories[2].id,
        text: "كم عدد كواكب المجموعة الشمسية؟",
        answer: "8 كواكب",
        level: "300" as const,
        isFree: true,
      },
      {
        categoryId: createdCategories[2].id,
        text: "ما هو العنصر الكيميائي الذي رمزه Au؟",
        answer: "الذهب",
        level: "600" as const,
        isFree: false,
      },
      {
        categoryId: createdCategories[2].id,
        text: "من اكتشف نظرية النسبية؟",
        answer: "ألبرت أينشتاين",
        level: "600" as const,
        isFree: false,
      },
      {
        categoryId: createdCategories[2].id,
        text: "ما هي سرعة الضوء في الفراغ؟",
        answer: "299,792,458 متر في الثانية",
        level: "900" as const,
        isFree: false,
      },
    ];

    await storage.createQuestions(sampleQuestions);

    console.log("✓ تم إضافة البيانات التجريبية بنجاح");
    console.log(`  - ${createdCategories.length} فئات`);
    console.log(`  - ${sampleQuestions.length} سؤال`);
  } catch (error) {
    console.error("✗ خطأ في إضافة البيانات التجريبية:", error);
  }
}

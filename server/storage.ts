import { randomUUID } from "crypto";
import type { Category, InsertCategory, Question, InsertQuestion, Alert, InsertAlert, CategoryStats } from "@shared/schema";

export interface IStorage {
  // Categories
  getAllCategories(): Promise<Category[]>;
  getCategoryById(id: string): Promise<Category | undefined>;
  createCategory(category: InsertCategory): Promise<Category>;
  updateCategory(id: string, category: Partial<InsertCategory>): Promise<Category | undefined>;
  deleteCategory(id: string): Promise<boolean>;

  // Questions
  getQuestionsByCategory(categoryId: string): Promise<Question[]>;
  getAllQuestions(): Promise<Question[]>;
  getQuestionById(id: string): Promise<Question | undefined>;
  createQuestion(question: InsertQuestion): Promise<Question>;
  createQuestions(questions: InsertQuestion[]): Promise<Question[]>;
  updateQuestion(id: string, question: Partial<InsertQuestion>): Promise<Question | undefined>;
  deleteQuestion(id: string): Promise<boolean>;
  deleteQuestionsByCategory(categoryId: string): Promise<boolean>;

  // Alerts
  getAllAlerts(): Promise<Alert[]>;
  getAlertsByCategory(categoryId: string): Promise<Alert[]>;
  createAlert(alert: InsertAlert): Promise<Alert>;
  markAlertAsRead(id: string): Promise<boolean>;
  markAllAlertsAsRead(): Promise<boolean>;
  deleteAlert(id: string): Promise<boolean>;

  // Stats
  getCategoryStats(): Promise<CategoryStats>;
}

export class MemStorage implements IStorage {
  private categories: Map<string, Category>;
  private questions: Map<string, Question>;
  private alerts: Map<string, Alert>;

  constructor() {
    this.categories = new Map();
    this.questions = new Map();
    this.alerts = new Map();
  }

  // Categories
  async getAllCategories(): Promise<Category[]> {
    return Array.from(this.categories.values()).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getCategoryById(id: string): Promise<Category | undefined> {
    return this.categories.get(id);
  }

  async createCategory(insertCategory: InsertCategory): Promise<Category> {
    const id = randomUUID();
    const now = new Date().toISOString();
    const category: Category = {
      ...insertCategory,
      id,
      totalQuestions: 0,
      level300Count: 0,
      level600Count: 0,
      level900Count: 0,
      freeQuestionsCount: 0,
      lastUpdated: now,
      createdAt: now,
    };
    this.categories.set(id, category);
    return category;
  }

  async updateCategory(id: string, updates: Partial<InsertCategory>): Promise<Category | undefined> {
    const category = this.categories.get(id);
    if (!category) return undefined;

    const updatedCategory: Category = {
      ...category,
      ...updates,
      lastUpdated: new Date().toISOString(),
    };
    this.categories.set(id, updatedCategory);
    return updatedCategory;
  }

  async deleteCategory(id: string): Promise<boolean> {
    const deleted = this.categories.delete(id);
    if (deleted) {
      await this.deleteQuestionsByCategory(id);
    }
    return deleted;
  }

  // Questions
  async getQuestionsByCategory(categoryId: string): Promise<Question[]> {
    return Array.from(this.questions.values()).filter(q => q.categoryId === categoryId);
  }

  async getAllQuestions(): Promise<Question[]> {
    return Array.from(this.questions.values());
  }

  async getQuestionById(id: string): Promise<Question | undefined> {
    return this.questions.get(id);
  }

  async createQuestion(insertQuestion: InsertQuestion): Promise<Question> {
    const id = randomUUID();
    const now = new Date().toISOString();
    const question: Question = {
      ...insertQuestion,
      id,
      spellingErrors: [],
      createdAt: now,
      updatedAt: now,
    };
    this.questions.set(id, question);
    await this.updateCategoryCounts(insertQuestion.categoryId);
    return question;
  }

  async createQuestions(insertQuestions: InsertQuestion[]): Promise<Question[]> {
    const questions: Question[] = [];
    const now = new Date().toISOString();

    for (const insertQuestion of insertQuestions) {
      const id = randomUUID();
      const question: Question = {
        ...insertQuestion,
        id,
        spellingErrors: [],
        createdAt: now,
        updatedAt: now,
      };
      this.questions.set(id, question);
      questions.push(question);
    }

    if (insertQuestions.length > 0) {
      await this.updateCategoryCounts(insertQuestions[0].categoryId);
    }

    return questions;
  }

  async updateQuestion(id: string, updates: Partial<InsertQuestion>): Promise<Question | undefined> {
    const question = this.questions.get(id);
    if (!question) return undefined;

    const updatedQuestion: Question = {
      ...question,
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this.questions.set(id, updatedQuestion);
    await this.updateCategoryCounts(question.categoryId);
    return updatedQuestion;
  }

  async deleteQuestion(id: string): Promise<boolean> {
    const question = this.questions.get(id);
    if (!question) return false;

    const deleted = this.questions.delete(id);
    if (deleted) {
      await this.updateCategoryCounts(question.categoryId);
    }
    return deleted;
  }

  async deleteQuestionsByCategory(categoryId: string): Promise<boolean> {
    const questions = Array.from(this.questions.values()).filter(q => q.categoryId === categoryId);
    questions.forEach(q => this.questions.delete(q.id));
    return true;
  }

  private async updateCategoryCounts(categoryId: string): Promise<void> {
    const category = this.categories.get(categoryId);
    if (!category) return;

    const questions = await this.getQuestionsByCategory(categoryId);
    const level300Count = questions.filter(q => q.level === "300").length;
    const level600Count = questions.filter(q => q.level === "600").length;
    const level900Count = questions.filter(q => q.level === "900").length;
    const freeQuestionsCount = questions.filter(q => q.isFree).length;

    const updatedCategory: Category = {
      ...category,
      totalQuestions: questions.length,
      level300Count,
      level600Count,
      level900Count,
      freeQuestionsCount,
      lastUpdated: new Date().toISOString(),
    };
    this.categories.set(categoryId, updatedCategory);
  }

  // Alerts
  async getAllAlerts(): Promise<Alert[]> {
    return Array.from(this.alerts.values()).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getAlertsByCategory(categoryId: string): Promise<Alert[]> {
    return Array.from(this.alerts.values())
      .filter(a => a.categoryId === categoryId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async createAlert(insertAlert: InsertAlert): Promise<Alert> {
    const id = randomUUID();
    const alert: Alert = {
      ...insertAlert,
      id,
      createdAt: new Date().toISOString(),
      isRead: false,
    };
    this.alerts.set(id, alert);
    return alert;
  }

  async markAlertAsRead(id: string): Promise<boolean> {
    const alert = this.alerts.get(id);
    if (!alert) return false;

    this.alerts.set(id, { ...alert, isRead: true });
    return true;
  }

  async markAllAlertsAsRead(): Promise<boolean> {
    const alerts = Array.from(this.alerts.values());
    alerts.forEach(alert => {
      this.alerts.set(alert.id, { ...alert, isRead: true });
    });
    return true;
  }

  async deleteAlert(id: string): Promise<boolean> {
    return this.alerts.delete(id);
  }

  // Stats
  async getCategoryStats(): Promise<CategoryStats> {
    const categories = await this.getAllCategories();
    const questions = await this.getAllQuestions();

    const totalCategories = categories.length;
    const totalQuestions = questions.length;

    const level300Questions = questions.filter(q => q.level === "300").length;
    const level600Questions = questions.filter(q => q.level === "600").length;
    const level900Questions = questions.filter(q => q.level === "900").length;
    const freeQuestions = questions.filter(q => q.isFree).length;

    const avgLevel300 = totalCategories > 0 ? level300Questions / totalCategories : 0;
    const avgLevel600 = totalCategories > 0 ? level600Questions / totalCategories : 0;
    const avgLevel900 = totalCategories > 0 ? level900Questions / totalCategories : 0;
    const freeQuestionsPercentage = totalQuestions > 0 ? (freeQuestions / totalQuestions) * 100 : 0;

    const topCategory = categories.reduce((max, cat) => 
      cat.totalQuestions > (max?.totalQuestions || 0) ? cat : max, 
      categories[0]
    );

    const bottomCategory = categories.reduce((min, cat) => 
      cat.totalQuestions < (min?.totalQuestions || Infinity) ? cat : min, 
      categories[0]
    );

    return {
      totalCategories,
      totalQuestions,
      avgLevel300,
      avgLevel600,
      avgLevel900,
      freeQuestionsPercentage,
      topCategory: topCategory ? { name: topCategory.name, count: topCategory.totalQuestions } : undefined,
      bottomCategory: bottomCategory ? { name: bottomCategory.name, count: bottomCategory.totalQuestions } : undefined,
    };
  }
}

export const storage = new MemStorage();

import { useQuery } from "@tanstack/react-query";
import { KpiCard } from "@/components/kpi-card";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FolderKanban, FileQuestion, TrendingUp, Gift, AlertCircle } from "lucide-react";
import { AlertBadge } from "@/components/alert-badge";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import type { Category, Alert, CategoryStats } from "@shared/schema";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery<CategoryStats>({
    queryKey: ["/api/stats"],
  });

  const { data: categories = [], isLoading: categoriesLoading } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const { data: alerts = [], isLoading: alertsLoading } = useQuery<Alert[]>({
    queryKey: ["/api/alerts"],
  });

  const unreadAlerts = alerts.filter((a) => !a.isRead).slice(0, 3);

  const levelDistribution = stats
    ? [
        { name: "مستوى 300", value: Math.round(stats.avgLevel300 * stats.totalCategories), fill: "hsl(var(--chart-1))" },
        { name: "مستوى 600", value: Math.round(stats.avgLevel600 * stats.totalCategories), fill: "hsl(var(--chart-2))" },
        { name: "مستوى 900", value: Math.round(stats.avgLevel900 * stats.totalCategories), fill: "hsl(var(--chart-3))" },
      ]
    : [];

  const categoryData = categories.map((cat) => ({
    name: cat.name.length > 15 ? cat.name.substring(0, 15) + "..." : cat.name,
    questions: cat.totalQuestions,
  }));

  const isLoading = statsLoading || categoriesLoading || alertsLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">جاري تحميل لوحة التحكم...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KpiCard
          title="إجمالي الفئات"
          value={stats?.totalCategories || 0}
          icon={FolderKanban}
          description="فئة نشطة"
        />
        <KpiCard
          title="إجمالي الأسئلة"
          value={stats?.totalQuestions || 0}
          icon={FileQuestion}
          description="سؤال في جميع الفئات"
        />
        <KpiCard
          title="متوسط الأسئلة"
          value={
            stats && stats.totalCategories > 0
              ? (stats.totalQuestions / stats.totalCategories).toFixed(1)
              : 0
          }
          icon={TrendingUp}
          description="سؤال لكل فئة"
        />
        <KpiCard
          title="الأسئلة المجانية"
          value={`${stats?.freeQuestionsPercentage.toFixed(0) || 0}%`}
          icon={Gift}
          description={`${Math.round((stats?.freeQuestionsPercentage || 0) * (stats?.totalQuestions || 0) / 100)} سؤال مجاني`}
        />
      </div>

      {/* التنبيهات الحرجة */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <div>
            <CardTitle className="text-xl font-bold">التنبيهات الحرجة</CardTitle>
            <CardDescription>
              {unreadAlerts.length > 0
                ? "التنبيهات التي تحتاج اهتمام فوري"
                : "لا توجد تنبيهات جديدة"}
            </CardDescription>
          </div>
          <Link href="/alerts">
            <Button variant="outline" size="sm" data-testid="button-view-all-alerts">
              عرض الكل
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          {unreadAlerts.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              لا توجد تنبيهات غير مقروءة
            </div>
          ) : (
            <div className="space-y-3">
              {unreadAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className="flex items-start gap-3 p-4 rounded-lg border border-border hover-elevate"
                  data-testid={`alert-item-${alert.id}`}
                >
                  <AlertCircle className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="font-semibold text-foreground">
                        {alert.categoryName}
                      </span>
                      <AlertBadge severity={alert.severity}>
                        {alert.severity === "critical"
                          ? "حرج"
                          : alert.severity === "high"
                          ? "عالي"
                          : alert.severity === "medium"
                          ? "متوسط"
                          : "منخفض"}
                      </AlertBadge>
                    </div>
                    <p className="text-sm text-muted-foreground">{alert.message}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* الرسوم البيانية */}
      {categories.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* توزيع الأسئلة حسب الفئات */}
          <Card>
            <CardHeader>
              <CardTitle>توزيع الأسئلة حسب الفئات</CardTitle>
              <CardDescription>عدد الأسئلة في كل فئة</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={categoryData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis
                    dataKey="name"
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                  />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--popover))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />
                  <Bar dataKey="questions" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* توزيع المستويات */}
          <Card>
            <CardHeader>
              <CardTitle>توزيع الأسئلة حسب المستويات</CardTitle>
              <CardDescription>نسبة الأسئلة في كل مستوى</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={levelDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) =>
                      `${name}: ${(percent * 100).toFixed(0)}%`
                    }
                    outerRadius={100}
                    dataKey="value"
                  >
                    {levelDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--popover))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                    }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}

      {categories.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <FolderKanban className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground mb-4">لا توجد فئات بعد</p>
            <Link href="/categories">
              <Button>إضافة أول فئة</Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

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

// بيانات تجريبية للعرض - سيتم استبدالها بالبيانات الحقيقية
const mockCategories = [
  { name: "التاريخ", questions: 85, level300: 30, level600: 35, level900: 20 },
  { name: "الجغرافيا", questions: 72, level300: 25, level600: 27, level900: 20 },
  { name: "العلوم", questions: 95, level300: 35, level600: 32, level900: 28 },
  { name: "الأدب", questions: 68, level300: 22, level600: 26, level900: 20 },
  { name: "الرياضيات", questions: 78, level300: 28, level600: 28, level900: 22 },
];

const levelDistribution = [
  { name: "مستوى 300", value: 140, fill: "hsl(var(--chart-1))" },
  { name: "مستوى 600", value: 148, fill: "hsl(var(--chart-2))" },
  { name: "مستوى 900", value: 110, fill: "hsl(var(--chart-3))" },
];

const mockAlerts = [
  {
    id: "1",
    categoryName: "التاريخ",
    severity: "high" as const,
    message: "فرق كبير بين مستويات الأسئلة (15 سؤال)",
  },
  {
    id: "2",
    categoryName: "الجغرافيا",
    severity: "medium" as const,
    message: "لم يتم تحديث الفئة منذ 45 يوم",
  },
  {
    id: "3",
    categoryName: "الأدب",
    severity: "critical" as const,
    message: "وجود 8 أخطاء إملائية تحتاج مراجعة",
  },
];

export default function Dashboard() {
  return (
    <div className="flex flex-col gap-6">
      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KpiCard
          title="إجمالي الفئات"
          value={5}
          icon={FolderKanban}
          description="فئة نشطة"
        />
        <KpiCard
          title="إجمالي الأسئلة"
          value={398}
          icon={FileQuestion}
          description="سؤال في جميع الفئات"
          trend={{ value: 12, isPositive: true }}
        />
        <KpiCard
          title="متوسط الأسئلة"
          value={79.6}
          icon={TrendingUp}
          description="سؤال لكل فئة"
        />
        <KpiCard
          title="الأسئلة المجانية"
          value="15%"
          icon={Gift}
          description="60 سؤال مجاني"
        />
      </div>

      {/* التنبيهات الحرجة */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <div>
            <CardTitle className="text-xl font-bold">التنبيهات الحرجة</CardTitle>
            <CardDescription>التنبيهات التي تحتاج اهتمام فوري</CardDescription>
          </div>
          <Link href="/alerts">
            <Button variant="outline" size="sm" data-testid="button-view-all-alerts">
              عرض الكل
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {mockAlerts.map((alert) => (
              <div
                key={alert.id}
                className="flex items-start gap-3 p-4 rounded-lg border border-border hover-elevate"
                data-testid={`alert-item-${alert.id}`}
              >
                <AlertCircle className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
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
        </CardContent>
      </Card>

      {/* الرسوم البيانية */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* توزيع الأسئلة حسب الفئات */}
        <Card>
          <CardHeader>
            <CardTitle>توزيع الأسئلة حسب الفئات</CardTitle>
            <CardDescription>عدد الأسئلة في كل فئة</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={mockCategories}>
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
    </div>
  );
}

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, FileSpreadsheet } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Legend,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from "recharts";

// بيانات تجريبية
const categoryData = [
  { name: "التاريخ", level300: 30, level600: 35, level900: 20 },
  { name: "الجغرافيا", level300: 25, level600: 27, level900: 20 },
  { name: "العلوم", level300: 35, level600: 32, level900: 28 },
  { name: "الأدب", level300: 22, level600: 26, level900: 20 },
  { name: "الرياضيات", level300: 28, level600: 28, level900: 22 },
];

const trendData = [
  { month: "يناير", questions: 320 },
  { month: "فبراير", questions: 340 },
  { month: "مارس", questions: 365 },
  { month: "أبريل", questions: 380 },
  { month: "مايو", questions: 398 },
];

const levelDistribution = [
  { name: "مستوى 300", value: 140, fill: "hsl(var(--chart-1))" },
  { name: "مستوى 600", value: 148, fill: "hsl(var(--chart-2))" },
  { name: "مستوى 900", value: 110, fill: "hsl(var(--chart-3))" },
];

const radarData = [
  { category: "التاريخ", completeness: 85, quality: 92, balance: 78 },
  { category: "الجغرافيا", completeness: 72, quality: 85, balance: 88 },
  { category: "العلوم", completeness: 95, quality: 88, balance: 82 },
  { category: "الأدب", completeness: 68, quality: 90, balance: 75 },
  { category: "الرياضيات", completeness: 78, quality: 87, balance: 90 },
];

export default function Reports() {
  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">التقارير والمخططات</h1>
          <p className="text-muted-foreground mt-1">
            تحليل شامل لبيانات المسابقات والأسئلة
          </p>
        </div>
        <Button className="gap-2" data-testid="button-export-excel">
          <FileSpreadsheet className="h-4 w-4" />
          تصدير إلى Excel
        </Button>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* توزيع الأسئلة حسب المستويات في كل فئة */}
        <Card>
          <CardHeader>
            <CardTitle>توزيع المستويات حسب الفئات</CardTitle>
            <CardDescription>
              عدد الأسئلة في كل مستوى لكل فئة
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={350}>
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
                <Legend />
                <Bar dataKey="level300" fill="hsl(var(--chart-1))" name="مستوى 300" radius={[4, 4, 0, 0]} />
                <Bar dataKey="level600" fill="hsl(var(--chart-2))" name="مستوى 600" radius={[4, 4, 0, 0]} />
                <Bar dataKey="level900" fill="hsl(var(--chart-3))" name="مستوى 900" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* اتجاه نمو الأسئلة */}
        <Card>
          <CardHeader>
            <CardTitle>اتجاه نمو الأسئلة</CardTitle>
            <CardDescription>إجمالي الأسئلة خلال الأشهر الماضية</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis
                  dataKey="month"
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
                <Line
                  type="monotone"
                  dataKey="questions"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  dot={{ fill: "hsl(var(--primary))" }}
                  name="عدد الأسئلة"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* توزيع الأسئلة الإجمالي */}
        <Card>
          <CardHeader>
            <CardTitle>التوزيع الإجمالي للمستويات</CardTitle>
            <CardDescription>نسبة الأسئلة في كل مستوى</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={350}>
              <PieChart>
                <Pie
                  data={levelDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) =>
                    `${name}: ${(percent * 100).toFixed(0)}%`
                  }
                  outerRadius={120}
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

        {/* تحليل جودة الفئات */}
        <Card>
          <CardHeader>
            <CardTitle>تحليل جودة الفئات</CardTitle>
            <CardDescription>
              الاكتمال، الجودة، والتوازن لكل فئة
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={350}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="hsl(var(--border))" />
                <PolarAngleAxis
                  dataKey="category"
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                />
                <PolarRadiusAxis stroke="hsl(var(--muted-foreground))" fontSize={10} />
                <Radar
                  name="الاكتمال"
                  dataKey="completeness"
                  stroke="hsl(var(--chart-1))"
                  fill="hsl(var(--chart-1))"
                  fillOpacity={0.3}
                />
                <Radar
                  name="الجودة"
                  dataKey="quality"
                  stroke="hsl(var(--chart-2))"
                  fill="hsl(var(--chart-2))"
                  fillOpacity={0.3}
                />
                <Radar
                  name="التوازن"
                  dataKey="balance"
                  stroke="hsl(var(--chart-3))"
                  fill="hsl(var(--chart-3))"
                  fillOpacity={0.3}
                />
                <Legend />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--popover))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

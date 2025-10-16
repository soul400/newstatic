import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileSpreadsheet } from "lucide-react";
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
import type { Category } from "@shared/schema";

export default function Reports() {
  const { data: categories = [], isLoading } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const categoryData = categories.map((cat) => ({
    name: cat.name.length > 12 ? cat.name.substring(0, 12) + "..." : cat.name,
    level300: cat.level300Count,
    level600: cat.level600Count,
    level900: cat.level900Count,
  }));

  const levelDistribution = [
    {
      name: "مستوى 300",
      value: categories.reduce((sum, cat) => sum + cat.level300Count, 0),
      fill: "hsl(var(--chart-1))",
    },
    {
      name: "مستوى 600",
      value: categories.reduce((sum, cat) => sum + cat.level600Count, 0),
      fill: "hsl(var(--chart-2))",
    },
    {
      name: "مستوى 900",
      value: categories.reduce((sum, cat) => sum + cat.level900Count, 0),
      fill: "hsl(var(--chart-3))",
    },
  ];

  const radarData = categories.slice(0, 5).map((cat) => {
    const total = cat.totalQuestions;
    const completeness = Math.min((total / 100) * 100, 100);
    const balance = 100 - Math.abs(cat.level300Count - cat.level600Count) - Math.abs(cat.level600Count - cat.level900Count);
    const quality = 100 - (cat.freeQuestionsCount / total) * 20;

    return {
      category: cat.name.length > 10 ? cat.name.substring(0, 10) + "..." : cat.name,
      completeness: Math.round(completeness),
      quality: Math.round(quality),
      balance: Math.round(Math.max(balance, 0)),
    };
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">جاري تحميل التقارير...</p>
        </div>
      </div>
    );
  }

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

      {categories.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">
              لا توجد بيانات لعرضها. قم بإضافة فئات وأسئلة أولاً.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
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
            {radarData.length > 0 && (
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>تحليل جودة الفئات</CardTitle>
                  <CardDescription>
                    الاكتمال، الجودة، والتوازن لكل فئة
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={400}>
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
            )}
          </div>
        </>
      )}
    </div>
  );
}

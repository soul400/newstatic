import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Filter, AlertCircle, AlertTriangle, Info, XCircle, Check } from "lucide-react";
import { AlertBadge } from "@/components/alert-badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// بيانات تجريبية
const mockAlerts = [
  {
    id: "1",
    categoryId: "1",
    categoryName: "التاريخ الإسلامي",
    type: "level_imbalance",
    severity: "high" as const,
    message: "فرق كبير بين مستويات الأسئلة",
    details: "يوجد فرق 15 سؤال بين مستوى 300 ومستوى 900. يُنصح بإضافة المزيد من الأسئلة في مستوى 900.",
    createdAt: "2025-01-16T10:30:00Z",
    isRead: false,
  },
  {
    id: "2",
    categoryId: "2",
    categoryName: "الجغرافيا العربية",
    type: "outdated",
    severity: "medium" as const,
    message: "لم يتم تحديث الفئة منذ فترة طويلة",
    details: "آخر تحديث كان منذ 45 يوماً. يُنصح بمراجعة المحتوى وإضافة أسئلة جديدة.",
    createdAt: "2025-01-15T14:20:00Z",
    isRead: false,
  },
  {
    id: "3",
    categoryId: "4",
    categoryName: "الأدب العربي",
    type: "spelling_error",
    severity: "critical" as const,
    message: "وجود أخطاء إملائية تحتاج مراجعة",
    details: "تم اكتشاف 8 أخطاء إملائية محتملة في الأسئلة. يُرجى المراجعة والتصحيح.",
    createdAt: "2025-01-16T09:15:00Z",
    isRead: false,
  },
  {
    id: "4",
    categoryId: "3",
    categoryName: "العلوم والطبيعة",
    type: "level_imbalance",
    severity: "low" as const,
    message: "اختلاف طفيف في توزيع المستويات",
    details: "فرق 7 أسئلة بين مستوى 300 ومستوى 900.",
    createdAt: "2025-01-14T16:45:00Z",
    isRead: true,
  },
  {
    id: "5",
    categoryId: "1",
    categoryName: "التاريخ الإسلامي",
    type: "spelling_error",
    severity: "medium" as const,
    message: "أخطاء إملائية محتملة",
    details: "تم اكتشاف 3 أخطاء إملائية محتملة.",
    createdAt: "2025-01-13T11:30:00Z",
    isRead: true,
  },
];

const alertTypeLabels = {
  spelling_error: "أخطاء إملائية",
  level_imbalance: "عدم توازن المستويات",
  outdated: "تحديث قديم",
  wrong_answer: "إجابة خاطئة",
};

export default function Alerts() {
  const [searchQuery, setSearchQuery] = useState("");
  const [severityFilter, setSeverityFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filteredAlerts = mockAlerts.filter((alert) => {
    const matchesSearch =
      alert.categoryName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      alert.message.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSeverity = severityFilter === "all" || alert.severity === severityFilter;
    const matchesType = typeFilter === "all" || alert.type === typeFilter;
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "unread" && !alert.isRead) ||
      (statusFilter === "read" && alert.isRead);
    return matchesSearch && matchesSeverity && matchesType && matchesStatus;
  });

  const unreadCount = mockAlerts.filter((a) => !a.isRead).length;

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">التنبيهات</h1>
          <p className="text-muted-foreground mt-1">
            {unreadCount} تنبيه غير مقروء من أصل {mockAlerts.length}
          </p>
        </div>
        <Button variant="outline" className="gap-2" data-testid="button-mark-all-read">
          <Check className="h-4 w-4" />
          تحديد الكل كمقروء
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="ابحث في التنبيهات..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-9"
                data-testid="input-search-alerts"
              />
            </div>

            {/* Severity Filter */}
            <Select value={severityFilter} onValueChange={setSeverityFilter}>
              <SelectTrigger data-testid="select-severity-filter">
                <SelectValue placeholder="الشدة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع الشدات</SelectItem>
                <SelectItem value="critical">حرج</SelectItem>
                <SelectItem value="high">عالي</SelectItem>
                <SelectItem value="medium">متوسط</SelectItem>
                <SelectItem value="low">منخفض</SelectItem>
              </SelectContent>
            </Select>

            {/* Type Filter */}
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger data-testid="select-type-filter">
                <SelectValue placeholder="النوع" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع الأنواع</SelectItem>
                <SelectItem value="spelling_error">أخطاء إملائية</SelectItem>
                <SelectItem value="level_imbalance">عدم توازن المستويات</SelectItem>
                <SelectItem value="outdated">تحديث قديم</SelectItem>
                <SelectItem value="wrong_answer">إجابة خاطئة</SelectItem>
              </SelectContent>
            </Select>

            {/* Status Filter */}
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger data-testid="select-status-filter">
                <SelectValue placeholder="الحالة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع الحالات</SelectItem>
                <SelectItem value="unread">غير مقروء</SelectItem>
                <SelectItem value="read">مقروء</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Alerts List */}
      <div className="space-y-3">
        {filteredAlerts.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Info className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">لا توجد تنبيهات تطابق معايير البحث</p>
            </CardContent>
          </Card>
        ) : (
          filteredAlerts.map((alert) => (
            <Card
              key={alert.id}
              className={`${!alert.isRead ? "border-r-4 border-r-primary" : ""}`}
              data-testid={`alert-card-${alert.id}`}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <CardTitle className="text-lg font-bold">
                        {alert.categoryName}
                      </CardTitle>
                      <AlertBadge severity={alert.severity}>
                        {alert.severity === "critical"
                          ? "حرج"
                          : alert.severity === "high"
                          ? "عالي"
                          : alert.severity === "medium"
                          ? "متوسط"
                          : "منخفض"}
                      </AlertBadge>
                      {!alert.isRead && (
                        <span className="inline-flex h-2 w-2 rounded-full bg-primary"></span>
                      )}
                    </div>
                    <CardDescription className="text-base font-medium text-foreground">
                      {alert.message}
                    </CardDescription>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {new Date(alert.createdAt).toLocaleDateString("ar-EG", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">{alert.details}</p>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" data-testid={`button-view-${alert.id}`}>
                    عرض التفاصيل
                  </Button>
                  {!alert.isRead && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="gap-2"
                      data-testid={`button-mark-read-${alert.id}`}
                    >
                      <Check className="h-4 w-4" />
                      تحديد كمقروء
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

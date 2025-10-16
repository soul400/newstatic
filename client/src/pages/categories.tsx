import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Upload, Search, Pencil, Trash2, FileSpreadsheet } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

// بيانات تجريبية
const mockCategories = [
  {
    id: "1",
    name: "التاريخ الإسلامي",
    totalQuestions: 85,
    level300: 30,
    level600: 35,
    level900: 20,
    freeQuestions: 12,
    lastUpdated: "2025-01-10",
  },
  {
    id: "2",
    name: "الجغرافيا العربية",
    totalQuestions: 72,
    level300: 25,
    level600: 27,
    level900: 20,
    freeQuestions: 10,
    lastUpdated: "2024-12-05",
  },
  {
    id: "3",
    name: "العلوم والطبيعة",
    totalQuestions: 95,
    level300: 35,
    level600: 32,
    level900: 28,
    freeQuestions: 15,
    lastUpdated: "2025-01-15",
  },
  {
    id: "4",
    name: "الأدب العربي",
    totalQuestions: 68,
    level300: 22,
    level600: 26,
    level900: 20,
    freeQuestions: 8,
    lastUpdated: "2024-11-28",
  },
  {
    id: "5",
    name: "الرياضيات",
    totalQuestions: 78,
    level300: 28,
    level600: 28,
    level900: 22,
    freeQuestions: 15,
    lastUpdated: "2025-01-08",
  },
];

export default function Categories() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const filteredCategories = mockCategories.filter((cat) =>
    cat.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">إدارة الفئات</h1>
          <p className="text-muted-foreground mt-1">
            إدارة جميع فئات المسابقات وأسئلتها
          </p>
        </div>
        <div className="flex gap-2">
          <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="gap-2" data-testid="button-upload-file">
                <Upload className="h-4 w-4" />
                رفع ملف
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>رفع ملف Excel/CSV</DialogTitle>
                <DialogDescription>
                  اختر ملف Excel أو CSV يحتوي على الأسئلة لإضافتها إلى الفئة
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="file-upload">اختر الملف</Label>
                  <Input
                    id="file-upload"
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    onChange={handleFileChange}
                    data-testid="input-file-upload"
                  />
                  {selectedFile && (
                    <p className="text-sm text-muted-foreground">
                      الملف المحدد: {selectedFile.name}
                    </p>
                  )}
                </div>
                <div className="rounded-lg bg-muted p-4">
                  <p className="text-sm text-muted-foreground">
                    <strong>تنسيق الملف المطلوب:</strong>
                  </p>
                  <ul className="text-sm text-muted-foreground mt-2 space-y-1 list-disc list-inside">
                    <li>العمود 1: نص السؤال</li>
                    <li>العمود 2: الإجابة</li>
                    <li>العمود 3: المستوى (300، 600، 900)</li>
                    <li>العمود 4: مجاني؟ (نعم/لا)</li>
                  </ul>
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setIsUploadDialogOpen(false)}
                  data-testid="button-cancel-upload"
                >
                  إلغاء
                </Button>
                <Button
                  onClick={() => {
                    // سيتم تنفيذ عملية الرفع هنا
                    setIsUploadDialogOpen(false);
                  }}
                  disabled={!selectedFile}
                  data-testid="button-confirm-upload"
                >
                  رفع الملف
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2" data-testid="button-add-category">
                <Plus className="h-4 w-4" />
                إضافة فئة جديدة
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>إضافة فئة جديدة</DialogTitle>
                <DialogDescription>
                  أدخل اسم الفئة الجديدة التي تريد إضافتها
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="category-name">اسم الفئة</Label>
                  <Input
                    id="category-name"
                    placeholder="مثال: التاريخ الإسلامي"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    data-testid="input-category-name"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsAddDialogOpen(false);
                    setNewCategoryName("");
                  }}
                  data-testid="button-cancel-add"
                >
                  إلغاء
                </Button>
                <Button
                  onClick={() => {
                    // سيتم تنفيذ عملية الإضافة هنا
                    setIsAddDialogOpen(false);
                    setNewCategoryName("");
                  }}
                  disabled={!newCategoryName.trim()}
                  data-testid="button-confirm-add"
                >
                  إضافة
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="ابحث عن فئة..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-9"
              data-testid="input-search-categories"
            />
          </div>
        </CardContent>
      </Card>

      {/* Categories Table */}
      <Card>
        <CardHeader>
          <CardTitle>قائمة الفئات ({filteredCategories.length})</CardTitle>
          <CardDescription>
            جميع الفئات المتاحة مع إحصائيات الأسئلة
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border border-border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-right">اسم الفئة</TableHead>
                  <TableHead className="text-center">إجمالي الأسئلة</TableHead>
                  <TableHead className="text-center">مستوى 300</TableHead>
                  <TableHead className="text-center">مستوى 600</TableHead>
                  <TableHead className="text-center">مستوى 900</TableHead>
                  <TableHead className="text-center">أسئلة مجانية</TableHead>
                  <TableHead className="text-center">آخر تحديث</TableHead>
                  <TableHead className="text-left">الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCategories.map((category) => (
                  <TableRow key={category.id} data-testid={`category-row-${category.id}`}>
                    <TableCell className="font-semibold text-foreground">
                      {category.name}
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge variant="secondary">{category.totalQuestions}</Badge>
                    </TableCell>
                    <TableCell className="text-center text-muted-foreground">
                      {category.level300}
                    </TableCell>
                    <TableCell className="text-center text-muted-foreground">
                      {category.level600}
                    </TableCell>
                    <TableCell className="text-center text-muted-foreground">
                      {category.level900}
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge variant="outline">{category.freeQuestions}</Badge>
                    </TableCell>
                    <TableCell className="text-center text-sm text-muted-foreground">
                      {new Date(category.lastUpdated).toLocaleDateString("ar-EG")}
                    </TableCell>
                    <TableCell className="text-left">
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          data-testid={`button-edit-${category.id}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive"
                          data-testid={`button-delete-${category.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

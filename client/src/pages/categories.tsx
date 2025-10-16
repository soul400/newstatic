import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Upload, Search, Pencil, Trash2 } from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import type { Category } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Categories() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedCategoryForUpload, setSelectedCategoryForUpload] = useState<string>("");

  const { toast } = useToast();

  const { data: categories = [], isLoading } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const createCategoryMutation = useMutation({
    mutationFn: async (name: string) => {
      return await apiRequest("POST", "/api/categories", { name });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/categories"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      setIsAddDialogOpen(false);
      setNewCategoryName("");
      toast({
        title: "تم إضافة الفئة بنجاح",
        description: "تم إضافة الفئة الجديدة إلى القائمة",
      });
    },
    onError: () => {
      toast({
        title: "خطأ",
        description: "حدث خطأ أثناء إضافة الفئة",
        variant: "destructive",
      });
    },
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/categories/${id}`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/categories"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      toast({
        title: "تم حذف الفئة",
        description: "تم حذف الفئة بنجاح",
      });
    },
    onError: () => {
      toast({
        title: "خطأ",
        description: "حدث خطأ أثناء حذف الفئة",
        variant: "destructive",
      });
    },
  });

  const uploadFileMutation = useMutation({
    mutationFn: async (data: { file: File; categoryId: string }) => {
      const formData = new FormData();
      formData.append("file", data.file);
      formData.append("categoryId", data.categoryId);

      const response = await fetch("/api/questions/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "فشل في رفع الملف");
      }

      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/categories"] });
      queryClient.invalidateQueries({ queryKey: ["/api/questions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/alerts"] });
      setIsUploadDialogOpen(false);
      setSelectedFile(null);
      setSelectedCategoryForUpload("");
      toast({
        title: "تم رفع الملف بنجاح",
        description: `تم إضافة ${data.questionsCount} سؤال إلى الفئة`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "خطأ في رفع الملف",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const filteredCategories = categories.filter((cat) =>
    cat.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">جاري تحميل الفئات...</p>
        </div>
      </div>
    );
  }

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
        <div className="flex gap-2 flex-wrap">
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
                  <Label htmlFor="category-select">اختر الفئة</Label>
                  <Select
                    value={selectedCategoryForUpload}
                    onValueChange={setSelectedCategoryForUpload}
                  >
                    <SelectTrigger data-testid="select-category-upload">
                      <SelectValue placeholder="اختر الفئة المراد إضافة الأسئلة إليها" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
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
                  onClick={() => {
                    setIsUploadDialogOpen(false);
                    setSelectedFile(null);
                    setSelectedCategoryForUpload("");
                  }}
                  data-testid="button-cancel-upload"
                >
                  إلغاء
                </Button>
                <Button
                  onClick={() => {
                    if (selectedFile && selectedCategoryForUpload) {
                      uploadFileMutation.mutate({
                        file: selectedFile,
                        categoryId: selectedCategoryForUpload,
                      });
                    }
                  }}
                  disabled={!selectedFile || !selectedCategoryForUpload || uploadFileMutation.isPending}
                  data-testid="button-confirm-upload"
                >
                  {uploadFileMutation.isPending ? "جاري الرفع..." : "رفع الملف"}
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
                  onClick={() => createCategoryMutation.mutate(newCategoryName)}
                  disabled={!newCategoryName.trim() || createCategoryMutation.isPending}
                  data-testid="button-confirm-add"
                >
                  {createCategoryMutation.isPending ? "جاري الإضافة..." : "إضافة"}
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
      {filteredCategories.length > 0 ? (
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
                        {category.level300Count}
                      </TableCell>
                      <TableCell className="text-center text-muted-foreground">
                        {category.level600Count}
                      </TableCell>
                      <TableCell className="text-center text-muted-foreground">
                        {category.level900Count}
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="outline">{category.freeQuestionsCount}</Badge>
                      </TableCell>
                      <TableCell className="text-center text-sm text-muted-foreground">
                        {new Date(category.lastUpdated).toLocaleDateString("ar-EG")}
                      </TableCell>
                      <TableCell className="text-left">
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive"
                            onClick={() => deleteCategoryMutation.mutate(category.id)}
                            disabled={deleteCategoryMutation.isPending}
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
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">
              {searchQuery ? "لا توجد نتائج للبحث" : "لا توجد فئات بعد"}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

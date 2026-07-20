'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { QRCodeCanvas } from 'qrcode.react';
import {
  UtensilsCrossed,
  Table2,
  Settings as SettingsIcon,
  LogOut,
  Plus,
  Trash2,
  Copy,
  Check,
  ImagePlus,
  Lock,
  Mail,
  ChefHat,
  Link2,
  QrCode,
  Loader2,
  Pencil,
  Tags,
  Banknote,
  Percent,
  TrendingUp,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  useMenuItems,
  useTables,
  useSettings,
  useAuth,
  useCategories,
  useOrders,
  type MenuItem,
  type Category,
  type Order,
} from '@/lib/store';

export default function AdminPage() {
  const router = useRouter();
  const { authed, ready } = useAuth();

  useEffect(() => {
    if (ready && !authed) {
      const params = new URLSearchParams(window.location.search);
      if (params.get('login') !== '1') {
        router.replace('/admin?login=1');
      }
    }
  }, [authed, ready, router]);

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!authed) {
    return <LoginScreen />;
  }

  return <Dashboard />;
}

function LoginScreen() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState('admin@test.com');
  const [password, setPassword] = useState('123456');
  const [error, setError] = useState('');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (login(email, password)) {
      router.replace('/admin');
    } else {
      setError('البريد الإلكتروني أو كلمة المرور غير صحيحة');
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-orange-50 via-amber-50 to-rose-50 p-4">
      <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-orange-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-rose-200/40 blur-3xl" />
      <Card className="w-full max-w-md animate-scale-in border-white/60 bg-white/80 shadow-2xl backdrop-blur-xl">
        <CardHeader className="space-y-3 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-rose-500 text-white shadow-lg shadow-orange-500/30">
            <ChefHat className="h-7 w-7" />
          </div>
          <CardTitle className="text-2xl">لوحة تحكم المطعم</CardTitle>
          <CardDescription>سجّل الدخول لإدارة القائمة والطاولات</CardDescription>
        </CardHeader>
        <form onSubmit={submit}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">البريد الإلكتروني</Label>
              <div className="relative">
                <Mail className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pr-10"
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">كلمة المرور</Label>
              <div className="relative">
                <Lock className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pr-10"
                  required
                />
              </div>
            </div>
            {error && (
              <p className="text-sm font-medium text-destructive animate-fade-in">{error}</p>
            )}
          </CardContent>
          <CardFooter className="flex-col gap-3">
            <Button type="submit" className="w-full" size="lg">
              تسجيل الدخول
            </Button>
            <p className="text-xs text-muted-foreground">
              بيانات تجريبية: admin@test.com / 123456
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}

function Dashboard() {
  const { logout } = useAuth();
  const { settings } = useSettings();
  const [tab, setTab] = useState('menu');

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50/50 via-background to-amber-50/40">
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-rose-500 text-white shadow-md shadow-orange-500/20">
              <ChefHat className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold leading-tight">{settings.restaurantName}</h1>
              <p className="text-xs text-muted-foreground">لوحة التحكم</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={logout} className="text-muted-foreground">
            <LogOut className="ml-2 h-4 w-4" />
            خروج
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        <StatsCards onNavigate={setTab} />
        <Tabs value={tab} onValueChange={setTab} className="w-full">
          <TabsList className="grid w-full max-w-lg grid-cols-4">
            <TabsTrigger value="menu" className="gap-2">
              <UtensilsCrossed className="h-4 w-4" />
              القائمة
            </TabsTrigger>
            <TabsTrigger value="categories" className="gap-2">
              <Tags className="h-4 w-4" />
              التصنيفات
            </TabsTrigger>
            <TabsTrigger value="tables" className="gap-2">
              <Table2 className="h-4 w-4" />
              الطاولات
            </TabsTrigger>
            <TabsTrigger value="settings" className="gap-2">
              <SettingsIcon className="h-4 w-4" />
              الإعدادات
            </TabsTrigger>
          </TabsList>

          <TabsContent value="menu" className="mt-6 animate-fade-in">
            <MenuTab />
          </TabsContent>
          <TabsContent value="categories" className="mt-6 animate-fade-in">
            <CategoriesTab />
          </TabsContent>
          <TabsContent value="tables" className="mt-6 animate-fade-in">
            <TablesTab />
          </TabsContent>
          <TabsContent value="settings" className="mt-6 animate-fade-in">
            <SettingsTab />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

function StatsCards({ onNavigate }: { onNavigate: (tab: string) => void }) {
  const { orders } = useOrders();
  const { tables } = useTables();

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const todayMs = startOfToday.getTime();

  const todays = orders.filter(
    (o) => o.completedAt && o.completedAt >= todayMs && o.status === 'completed'
  );

  const revenue = todays.reduce(
    (sum, o) => sum + o.items.reduce((s, i) => s + i.price * i.quantity, 0) - (o.discount || 0),
    0
  );
  const cash = todays
    .filter((o) => o.paymentMethod === 'cash')
    .reduce(
      (sum, o) => sum + o.items.reduce((s, i) => s + i.price * i.quantity, 0) - (o.discount || 0),
      0
    );
  const discounts = todays.reduce((sum, o) => sum + (o.discount || 0), 0);

  const activeTableIds = new Set(
    orders.filter((o) => o.status === 'open').map((o) => o.tableId)
  );
  const activeCount = tables.filter((t) => activeTableIds.has(t.id)).length;

  const fmt = (n: number) => `${n.toLocaleString('en-US')} د.ع`;

  return (
    <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
      <StatCard
        title="إيرادات اليوم"
        value={fmt(revenue)}
        gradient="bg-gradient-to-br from-pink-50 to-rose-100"
        icon={<TrendingUp className="h-5 w-5 text-rose-600" />}
        onClick={() => onNavigate('menu')}
      />
      <StatCard
        title="إجمالي الكاش الوارد"
        value={fmt(cash)}
        gradient="bg-gradient-to-br from-emerald-50 to-teal-100"
        icon={<Banknote className="h-5 w-5 text-emerald-600" />}
        onClick={() => onNavigate('menu')}
      />
      <StatCard
        title="طاولات نشطة"
        value={`${activeCount} / ${tables.length}`}
        gradient="bg-gradient-to-br from-blue-50 to-indigo-100"
        icon={<UtensilsCrossed className="h-5 w-5 text-blue-600" />}
        onClick={() => onNavigate('tables')}
      />
      <StatCard
        title="إجمالي الخصومات"
        value={fmt(discounts)}
        gradient="bg-gradient-to-br from-orange-50 to-amber-100"
        icon={<Percent className="h-5 w-5 text-orange-600" />}
        onClick={() => onNavigate('menu')}
      />
    </div>
  );
}

function StatCard({
  title,
  value,
  gradient,
  icon,
  onClick,
}: {
  title: string;
  value: string;
  gradient: string;
  icon: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`group flex items-center justify-between rounded-2xl ${gradient} p-5 text-right shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md animate-slide-up`}
    >
      <div className="space-y-1">
        <p className="text-sm font-medium text-foreground/70">{title}</p>
        <p className="text-2xl font-bold text-foreground">{value}</p>
      </div>
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/60 backdrop-blur-sm transition-transform group-hover:scale-105">
        {icon}
      </div>
    </button>
  );
}

function MenuTab() {
  const { items, ready, add, remove } = useMenuItems();
  const { settings } = useSettings();
  const { categories } = useCategories();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || '');
  const fileRef = useRef<HTMLInputElement>(null);

  const reset = () => {
    setName('');
    setPrice('');
    setDescription('');
    setImage('');
    setCategoryId(categories[0]?.id || '');
  };

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setImage(reader.result as string);
    reader.readAsDataURL(file);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !price.trim()) return;
    add({
      name: name.trim(),
      price: Number(price),
      description: description.trim(),
      image,
      categoryId,
    });
    reset();
    setOpen(false);
  };

  const categoryName = (id: string) => categories.find((c) => c.id === id)?.name || '';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">أصناف القائمة</h2>
          <p className="text-sm text-muted-foreground">
            {ready ? `${items.length} صنف` : 'جارٍ التحميل...'}
          </p>
        </div>
        <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) reset(); }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="ml-2 h-4 w-4" />
              إضافة صنف
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>إضافة صنف جديد</DialogTitle>
              <DialogDescription>أدخل تفاصيل الطبق بالعربية والسعر بالدينار العراقي</DialogDescription>
            </DialogHeader>
            <form onSubmit={submit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">اسم الصنف</Label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="مثال: دولمة ورق عنب" required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="price">السعر ({settings.currency})</Label>
                  <Input id="price" type="number" min="0" step="250" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="5000" required />
                </div>
                <div className="space-y-2">
                  <Label>التصنيف</Label>
                  <Select value={categoryId} onValueChange={setCategoryId}>
                    <SelectTrigger>
                      <SelectValue placeholder="اختر تصنيف" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((c) => (
                        <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="desc">الوصف</Label>
                <Textarea id="desc" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="وصف قصير للطبق..." />
              </div>
              <div className="space-y-2">
                <Label>صورة الطبق</Label>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleFile(e.target.files?.[0])}
                />
                {image ? (
                  <div className="relative overflow-hidden rounded-lg border">
                    <img src={image} alt="preview" className="h-40 w-full object-cover" />
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      className="absolute left-2 top-2"
                      onClick={() => setImage('')}
                    >
                      تغيير
                    </Button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="flex h-32 w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                  >
                    <ImagePlus className="h-6 w-6" />
                    <span className="text-sm">اختر صورة</span>
                  </button>
                )}
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                  إلغاء
                </Button>
                <Button type="submit">حفظ الصنف</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {ready && items.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center gap-3 py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted">
              <UtensilsCrossed className="h-6 w-6 text-muted-foreground" />
            </div>
            <div>
              <p className="font-medium">لا توجد أصناف بعد</p>
              <p className="text-sm text-muted-foreground">ابدأ بإضافة أول طبق إلى قائمتك</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <MenuCard key={item.id} item={item} currency={settings.currency} categoryName={categoryName(item.categoryId)} onDelete={remove} />
          ))}
        </div>
      )}
    </div>
  );
}

function MenuCard({
  item,
  currency,
  categoryName,
  onDelete,
}: {
  item: MenuItem;
  currency: string;
  categoryName: string;
  onDelete: (id: string) => void;
}) {
  return (
    <Card className="group overflow-hidden transition-all hover:shadow-lg animate-slide-up">
      <div className="relative h-44 w-full overflow-hidden bg-muted">
        {item.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.image}
            alt={item.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted-foreground">
            <UtensilsCrossed className="h-8 w-8" />
          </div>
        )}
        {categoryName && (
          <span className="absolute right-3 top-3 rounded-full bg-background/90 px-3 py-1 text-xs font-medium shadow-sm backdrop-blur">
            {categoryName}
          </span>
        )}
      </div>
      <CardContent className="space-y-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-bold leading-tight">{item.name}</h3>
          <span className="shrink-0 rounded-full bg-primary/10 px-3 py-1 text-sm font-bold text-primary">
            {item.price.toLocaleString('en-US')} {currency}
          </span>
        </div>
        {item.description && (
          <p className="text-sm text-muted-foreground line-clamp-2">{item.description}</p>
        )}
      </CardContent>
      <CardFooter className="justify-end border-t bg-muted/30 p-3">
        <Button
          variant="ghost"
          size="sm"
          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
          onClick={() => onDelete(item.id)}
        >
          <Trash2 className="ml-2 h-4 w-4" />
          حذف
        </Button>
      </CardFooter>
    </Card>
  );
}

function CategoriesTab() {
  const { categories, ready, add, update, remove } = useCategories();
  const { items } = useMenuItems();
  const [newName, setNewName] = useState('');
  const [editId, setEditId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    add(newName);
    setNewName('');
  };

  const saveEdit = () => {
    if (!editId || !editName.trim()) return;
    update(editId, editName);
    setEditId(null);
    setEditName('');
  };

  const countFor = (id: string) => items.filter((i) => i.categoryId === id).length;

  return (
    <div className="space-y-6">
      <Card className="border-primary/20 bg-primary/5">
        <CardHeader>
          <CardTitle className="text-lg">إضافة تصنيف جديد</CardTitle>
          <CardDescription>نظّم أصناف قائمتك في تصنيفات يراها الزبون</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1 space-y-2">
              <Label htmlFor="cat-name">اسم التصنيف</Label>
              <Input id="cat-name" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="مثال: عصائر طازجة" required />
            </div>
            <Button type="submit" size="lg">
              <Plus className="ml-2 h-4 w-4" />
              إضافة
            </Button>
          </form>
        </CardContent>
      </Card>

      <div>
        <h2 className="mb-3 text-xl font-bold">
          التصنيفات {ready && <span className="text-muted-foreground font-normal">({categories.length})</span>}
        </h2>
        {ready && categories.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center gap-3 py-16 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted">
                <Tags className="h-6 w-6 text-muted-foreground" />
              </div>
              <div>
                <p className="font-medium">لا توجد تصنيفات</p>
                <p className="text-sm text-muted-foreground">أضف تصنيفاً لتنظيم قائمتك</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => (
              <CategoryCard
                key={cat.id}
                cat={cat}
                count={countFor(cat.id)}
                editing={editId === cat.id}
                editName={editName}
                onStartEdit={() => { setEditId(cat.id); setEditName(cat.name); }}
                onCancelEdit={() => { setEditId(null); setEditName(''); }}
                onSaveEdit={saveEdit}
                onEditNameChange={setEditName}
                onDelete={remove}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function CategoryCard({
  cat,
  count,
  editing,
  editName,
  onStartEdit,
  onCancelEdit,
  onSaveEdit,
  onEditNameChange,
  onDelete,
}: {
  cat: Category;
  count: number;
  editing: boolean;
  editName: string;
  onStartEdit: () => void;
  onCancelEdit: () => void;
  onSaveEdit: () => void;
  onEditNameChange: (v: string) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <Card className="animate-slide-up transition-all hover:shadow-md">
      <CardContent className="p-4">
        {editing ? (
          <div className="flex items-center gap-2">
            <Input value={editName} onChange={(e) => onEditNameChange(e.target.value)} autoFocus onKeyDown={(e) => { if (e.key === 'Enter') onSaveEdit(); if (e.key === 'Escape') onCancelEdit(); }} />
            <Button size="icon" onClick={onSaveEdit} className="h-9 w-9 shrink-0">
              <Check className="h-4 w-4" />
            </Button>
            <Button size="icon" variant="outline" onClick={onCancelEdit} className="h-9 w-9 shrink-0">
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Tags className="h-4 w-4" />
              </div>
              <div>
                <p className="font-bold leading-tight">{cat.name}</p>
                <p className="text-xs text-muted-foreground">{count} صنف</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onStartEdit}>
                <Pencil className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={() => onDelete(cat.id)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function TablesTab() {
  const { tables, ready, add, remove } = useTables();
  const [number, setNumber] = useState('');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const n = Number(number);
    if (!n || n < 1) return;
    add(n);
    setNumber('');
  };

  return (
    <div className="space-y-6">
      <Card className="border-primary/20 bg-primary/5">
        <CardHeader>
          <CardTitle className="text-lg">إضافة طاولة جديدة</CardTitle>
          <CardDescription>سيتم توليد رمز QR ورابط فريد تلقائياً</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1 space-y-2">
              <Label htmlFor="table-number">رقم الطاولة</Label>
              <Input
                id="table-number"
                type="number"
                min="1"
                value={number}
                onChange={(e) => setNumber(e.target.value)}
                placeholder="1"
                required
              />
            </div>
            <Button type="submit" size="lg">
              <Plus className="ml-2 h-4 w-4" />
              إضافة الطاولة
            </Button>
          </form>
        </CardContent>
      </Card>

      <div>
        <h2 className="mb-3 text-xl font-bold">
          الطاولات {ready && <span className="text-muted-foreground font-normal">({tables.length})</span>}
        </h2>
        {ready && tables.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center gap-3 py-16 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted">
                <Table2 className="h-6 w-6 text-muted-foreground" />
              </div>
              <div>
                <p className="font-medium">لا توجد طاولات بعد</p>
                <p className="text-sm text-muted-foreground">أضف طاولة لتوليد رمز QR الخاص بها</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tables.map((t) => (
              <TableCard key={t.id} table={t} onDelete={remove} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function TableCard({
  table,
  onDelete,
}: {
  table: { id: string; number: number; createdAt: number };
  onDelete: (id: string) => void;
}) {
  const [origin, setOrigin] = useState('');
  const [copied, setCopied] = useState(false);
  const qrRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') setOrigin(window.location.origin);
  }, []);

  const menuUrl = `${origin}/menu/${table.id}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(menuUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const downloadQr = () => {
    const canvas = qrRef.current?.querySelector('canvas');
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `table-${table.number}-qr.png`;
    a.click();
  };

  return (
    <Card className="overflow-hidden animate-slide-up transition-all hover:shadow-lg">
      <CardHeader className="flex-row items-center justify-between space-y-0 bg-gradient-to-l from-primary/10 to-transparent">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Table2 className="h-4 w-4" />
          </div>
          <div>
            <CardTitle className="text-base">طاولة رقم {table.number}</CardTitle>
            <p className="text-xs text-muted-foreground">#{table.id.slice(0, 8)}</p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
          onClick={() => onDelete(table.id)}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent className="space-y-4 pt-4">
        <div ref={qrRef} className="flex justify-center rounded-lg bg-white p-4">
          <QRCodeCanvas
            value={menuUrl}
            size={180}
            level="M"
            includeMargin
            fgColor="#1a1410"
            bgColor="#ffffff"
          />
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2 rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">
            <Link2 className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate" dir="ltr">{menuUrl}</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" size="sm" onClick={copyLink}>
              {copied ? <Check className="ml-2 h-4 w-4 text-green-600" /> : <Copy className="ml-2 h-4 w-4" />}
              {copied ? 'تم النسخ' : 'نسخ الرابط'}
            </Button>
            <Button variant="outline" size="sm" onClick={downloadQr}>
              <QrCode className="ml-2 h-4 w-4" />
              تحميل QR
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function SettingsTab() {
  const { settings, update } = useSettings();
  const [name, setName] = useState(settings.restaurantName);
  const [currency, setCurrency] = useState(settings.currency);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setName(settings.restaurantName);
    setCurrency(settings.currency);
  }, [settings]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    update({ restaurantName: name.trim() || 'مطعم', currency: currency.trim() || 'د.ع' });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="max-w-lg">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">إعدادات المطعم</CardTitle>
          <CardDescription>تظهر هذه الإعدادات في صفحة القائمة العامة</CardDescription>
        </CardHeader>
        <form onSubmit={submit}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="rname">اسم المطعم</Label>
              <Input id="rname" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="currency">رمز العملة</Label>
              <Input id="currency" value={currency} onChange={(e) => setCurrency(e.target.value)} required />
            </div>
          </CardContent>
          <CardFooter className="gap-3">
            <Button type="submit">حفظ التغييرات</Button>
            {saved && (
              <span className="flex items-center gap-1 text-sm font-medium text-green-600 animate-fade-in">
                <Check className="h-4 w-4" />
                تم الحفظ
              </span>
            )}
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}

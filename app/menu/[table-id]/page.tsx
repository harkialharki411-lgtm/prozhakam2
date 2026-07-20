'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { UtensilsCrossed, ChefHat, MapPin, Loader2, ArrowRight } from 'lucide-react';
import { useMenuItems, useTables, useSettings, useCategories } from '@/lib/store';

export default function PublicMenuPage() {
  const params = useParams();
  const tableId = params?.['table-id'] as string;
  const { items, ready: menuReady } = useMenuItems();
  const { getById, ready: tablesReady } = useTables();
  const { settings, ready: settingsReady } = useSettings();
  const { categories, ready: categoriesReady } = useCategories();

  const [table, setTable] = useState<{ number: number } | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [activeCat, setActiveCat] = useState<string>('all');

  useEffect(() => {
    if (!tablesReady || !tableId) return;
    const t = getById(tableId);
    if (t) setTable({ number: t.number });
    else setNotFound(true);
  }, [tablesReady, tableId, getById]);

  const ready = menuReady && tablesReady && settingsReady && categoriesReady;

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-orange-50/30">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-orange-50/30 p-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted">
          <MapPin className="h-7 w-7 text-muted-foreground" />
        </div>
        <div>
          <h1 className="text-xl font-bold">الطاولة غير موجودة</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            هذا الرابط غير صالح. يرجى مسح رمز QR الصحيح من الطاولة.
          </p>
        </div>
      </div>
    );
  }

  // categories that actually have items, plus "all"
  const usedCategoryIds = new Set(items.map((i) => i.categoryId));
  const visibleCategories = categories.filter((c) => usedCategoryIds.has(c.id));
  const showTabs = visibleCategories.length > 1;

  const filtered = activeCat === 'all' ? items : items.filter((i) => i.categoryId === activeCat);
  const catName = (id: string) => categories.find((c) => c.id === id)?.name || '';

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50/40 via-background to-background">
      <header className="sticky top-0 z-20 border-b border-border/50 bg-background/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-rose-500 text-white shadow-md shadow-orange-500/20">
              <ChefHat className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold leading-tight">{settings.restaurantName}</h1>
              {table && (
                <p className="text-xs text-muted-foreground">طاولة رقم {table.number}</p>
              )}
            </div>
          </div>
          <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            {items.length} صنف
          </span>
        </div>
        {showTabs && (
          <div className="mx-auto max-w-3xl overflow-x-auto px-4 pb-3">
            <div className="flex gap-2">
              <CatPill active={activeCat === 'all'} onClick={() => setActiveCat('all')}>
                الكل
              </CatPill>
              {visibleCategories.map((c) => (
                <CatPill key={c.id} active={activeCat === c.id} onClick={() => setActiveCat(c.id)}>
                  {c.name}
                </CatPill>
              ))}
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto max-w-3xl px-4 pb-16 pt-6">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 py-24 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
              <UtensilsCrossed className="h-7 w-7 text-muted-foreground" />
            </div>
            <div>
              <p className="font-medium">لا توجد أصناف في هذا التصنيف</p>
              <p className="text-sm text-muted-foreground">جرّب تصنيفاً آخر</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {filtered.map((item) => (
              <PublicMenuCard
                key={item.id}
                item={item}
                categoryName={catName(item.categoryId)}
                currency={settings.currency}
              />
            ))}
          </div>
        )}
      </main>

      <footer className="border-t border-border/50 py-6 text-center text-xs text-muted-foreground">
        {settings.restaurantName} — طلب عبر رمز QR
      </footer>
    </div>
  );
}

function CatPill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium transition-all ${
        active
          ? 'bg-primary text-primary-foreground shadow-sm'
          : 'bg-muted text-muted-foreground hover:bg-accent'
      }`}
    >
      {children}
    </button>
  );
}

function PublicMenuCard({
  item,
  categoryName,
  currency,
}: {
  item: { id: string; name: string; price: number; description: string; image: string; categoryId: string };
  categoryName: string;
  currency: string;
}) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border/60 bg-card shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md animate-slide-up">
      <div className="relative aspect-square w-full overflow-hidden bg-muted">
        {item.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.image}
            alt={item.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted-foreground">
            <UtensilsCrossed className="h-7 w-7" />
          </div>
        )}
        {categoryName && (
          <span className="absolute right-2 top-2 rounded-full bg-background/90 px-2 py-0.5 text-[10px] font-medium shadow-sm backdrop-blur">
            {categoryName}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <h3 className="line-clamp-2 text-sm font-bold leading-snug">{item.name}</h3>
        {item.description && (
          <p className="line-clamp-2 text-xs text-muted-foreground">{item.description}</p>
        )}
        <div className="mt-auto flex items-center justify-between pt-1.5">
          <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary">
            {item.price.toLocaleString('en-US')} {currency}
          </span>
          <ArrowRight className="h-3.5 w-3.5 text-muted-foreground transition-transform group-hover:-translate-x-1" />
        </div>
      </div>
    </article>
  );
}

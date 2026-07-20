'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ChefHat, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => router.push('/admin'), 1500);
    return () => clearTimeout(timer);
  }, [router]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-gradient-to-br from-orange-50 via-amber-50 to-rose-50 p-6 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-rose-500 text-white shadow-lg shadow-orange-500/30 animate-scale-in">
        <ChefHat className="h-8 w-8" />
      </div>
      <div className="animate-fade-in">
        <h1 className="text-2xl font-bold">مطعم الذواقة</h1>
        <p className="mt-1 text-sm text-muted-foreground">جارٍ التحويل إلى لوحة التحكم...</p>
      </div>
      <Button onClick={() => router.push('/admin')} variant="outline">
        الذهاب إلى لوحة التحكم
        <ArrowLeft className="mr-2 h-4 w-4" />
      </Button>
    </div>
  );
}

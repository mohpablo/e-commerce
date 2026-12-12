import { cache, Suspense } from "react";
import { Header } from "@/components/common/header";
import { Footer } from "@/components/common/footer";
import {
  StoreHeaderSkeleton,
  StoreFooterSkeleton,
} from "@/components/loading/layout-skeletons";

import { getCategories } from "@/services/category/category.service";
import { getCartCount } from "@/services/cart/cart.service";
import { getCurrentUser } from "@/lib/session";

const getLayoutCategories = cache(getCategories);

async function StoreHeader() {
  const [user, categories] = await Promise.all([
    getCurrentUser(),
    getLayoutCategories(),
  ]);
  const cartCount = user ? await getCartCount(user.id) : 0;
  return <Header categories={categories} cartCount={cartCount} user={user} />;
}

async function StoreFooter() {
  const categories = await getLayoutCategories();
  return <Footer categories={categories} />;
}

export default function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative isolate min-h-screen bg-background text-foreground">
      <div className="relative z-10 flex min-h-screen flex-col">
        <Suspense fallback={<StoreHeaderSkeleton />}>
          <StoreHeader />
        </Suspense>
        <main className="flex-1">{children}</main>
        <Suspense fallback={<StoreFooterSkeleton />}>
          <StoreFooter />
        </Suspense>
      </div>
    </div>
  );
}

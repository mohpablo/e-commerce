import { AdminListSkeleton } from "@/components/loading/page-skeletons";

export default function AdminProductsLoading() {
  return <AdminListSkeleton label="inventory" rows={10} />;
}

import { Catalog, type CatalogFilters } from "@/features/learning/components/catalog";
export const metadata = { title: "Free courses & resources" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<CatalogFilters>;
}) {
  return <Catalog filters={await searchParams} />;
}

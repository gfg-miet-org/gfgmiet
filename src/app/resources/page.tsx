import { Catalog, type CatalogFilters } from "@/features/learning/components/catalog";
export const metadata = { title: "Free resources" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<CatalogFilters>;
}) {
  return <Catalog base="/resources" filters={await searchParams} />;
}

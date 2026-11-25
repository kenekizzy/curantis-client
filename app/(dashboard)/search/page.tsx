import { Suspense } from "react";
import { SearchPageClient } from "@/features/search/components/search-page-client";

export default function SearchPage() {
  return (
    <Suspense fallback={null}>
      <SearchPageClient />
    </Suspense>
  );
}

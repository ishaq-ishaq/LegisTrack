import { Suspense } from "react";
import { SearchClient } from "./search-client";

export const metadata = {
  title: "Search | Katsina LegisTrack"
};

export default function SearchPage() {
  return (
    <Suspense fallback={null}>
      <SearchClient/>
    </Suspense>
  );
}

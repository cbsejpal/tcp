import type { Metadata } from "next";
import { NotFoundContent } from "@/components/NotFoundContent";

export const metadata: Metadata = { title: "Page not found" };

/** 404 for `notFound()` calls inside the public shell (header, <main>, footer). */
export default function SiteNotFound() {
  return <NotFoundContent />;
}

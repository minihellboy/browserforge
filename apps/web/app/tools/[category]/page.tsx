import { ToolCategory } from "@/lib/registry/types";
import CategoryContent from "./category-content";

export function generateStaticParams() {
  return Object.values(ToolCategory).map((category) => ({ category }));
}

export default function CategoryPage({ params }: { params: { category: string } }) {
  return <CategoryContent category={params.category} />;
}

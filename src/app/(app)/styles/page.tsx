import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Styles from "@/services/app/page/styles";

export const metadata = buildMetadata({ title: "스타일", description: "크롭 컷부터 커튼 헤어까지 스타일별 옆머리 길이와 손질법을 비교하세요.", path: "/styles" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Styles />
    </Suspense>
  );
}

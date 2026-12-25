import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Styles from "@/services/app/page/styles";

export const metadata = buildMetadata({ title: "스타일", description: "크롭 컷부터 커튼 헤어까지 사진으로 고르면 어울리는 옆머리 길이로 시각을 잡아요.", path: "/styles" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Styles />
    </Suspense>
  );
}

import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Price from "@/services/app/page/price";

export const metadata = buildMetadata({ title: "가격", description: "컷과 면도 요금, 소요 시간, 추천 커트 주기와 예약 변경·취소 기준을 확인하세요.", path: "/price" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Price />
    </Suspense>
  );
}

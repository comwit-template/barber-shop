import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Price from "@/services/app/page/price";

export const metadata = buildMetadata({ title: "가격", description: "컷, 면도, 컷과 면도의 가격과 걸리는 시간이에요. 적힌 금액이 그대로 내실 금액이에요.", path: "/price" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Price />
    </Suspense>
  );
}

import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Barbers from "@/services/app/page/barbers";

export const metadata = buildMetadata({ title: "바버", description: "바버별 담당 서비스와 근무 요일, 다음 다섯 근무일의 빈 시간을 확인하세요.", path: "/barbers" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Barbers />
    </Suspense>
  );
}

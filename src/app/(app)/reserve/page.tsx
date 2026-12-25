import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Reserve from "@/services/app/page/reserve";

export const metadata = buildMetadata({ title: "예약", description: "바버와 할 일을 고르고 남아 있는 빗살을 눌러 시각을 잡으세요. 몇 주 뒤 같은 시각도 함께 예약할 수 있어요.", path: "/reserve" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Reserve />
    </Suspense>
  );
}

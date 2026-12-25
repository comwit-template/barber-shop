import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Barbers from "@/services/app/page/barbers";

export const metadata = buildMetadata({ title: "바버", description: "바버 세 명의 소개와 앞으로 다섯 날의 빈 시간을 작은 빗으로 보여 드려요.", path: "/barbers" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Barbers />
    </Suspense>
  );
}

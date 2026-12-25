import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Sides from "@/services/app/page/sides";

export const metadata = buildMetadata({ title: "옆머리 길이", description: "0, 3, 6, 9, 12mm로 자른 옆모습을 같은 사람의 사진으로 견주고, 길이마다 다시 오기 좋은 때를 확인하세요.", path: "/sides" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Sides />
    </Suspense>
  );
}

'use client'

import type { Shop } from '@/lib/shop'
import { CombBoard, Picture, type Draft } from '@/services/app/_components'

/** 박하색 천 위에 놓인 빗 하나. 빗살을 누르면 그 시각이 잡히고 몇 주 뒤 같은 시각이 함께 나온다. */
export function Hero({ shop, draft, failed }: { shop: Shop; draft: Draft; failed: string | null }) {
  return (
    <section className="relative flex flex-col pt-15 pb-8 md:min-h-svh md:justify-center md:pt-20 md:pb-10">
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
        <Picture image={shop.cloth.image} mobileImage={shop.cloth.mobileImage} alt="" eager className="size-full bg-background" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-t from-background to-transparent" />
      </div>
      <h1 className="sr-only">{shop.name} {shop.koreanName}</h1>
      <div className="relative">
        <CombBoard draft={draft} failed={failed} />
      </div>
    </section>
  )
}

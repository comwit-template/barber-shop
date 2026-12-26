'use client'

import Link from 'next/link'
import type { Shop } from '@/lib/shop'
import { cn } from '@/lib/utils'
import { container, PriceList, sectionTitle, textLink } from '@/services/app/_components'

export function PriceSection({ shop }: { shop: Shop }) {
  return (
    <section className={cn(container, 'pt-24 md:pt-44')}>
      <h2 className={sectionTitle}>서비스별 요금과 소요 시간</h2>
      <PriceList shop={shop} className="mt-8 md:mt-14" />
      <div className="mt-6 flex flex-col gap-x-10 gap-y-2 md:flex-row md:items-start md:justify-between">
        {shop.priceNote ? <p className="max-w-2xl text-body text-pretty text-soft-foreground">{shop.priceNote}</p> : null}
        <Link href="/price" className={cn(textLink, 'shrink-0')}>변경·취소 기준 보기</Link>
      </div>
    </section>
  )
}

'use client'

import Link from 'next/link'
import { Button } from '@/lib/components/ui/button'
import { cn } from '@/lib/utils'
import { container, pageTitle, PriceList, sectionTitle } from '@/services/app/_components'
import { useShop } from '@/services/app/state/shop'

export default function Price() {
  const view = useShop((state) => ({ view: state.view.suspend() })).view.data
  if (!view) return null
  const { shop } = view
  return (
    <div className={cn(container, 'pt-8 pb-24 md:pt-16 md:pb-44')}>
      <h1 className={pageTitle}>가격</h1>
      <PriceList shop={shop} className="mt-9 md:mt-16">
        {(service) => <Button asChild variant="outline" className="h-12 border-foreground bg-transparent px-6 text-body font-medium max-md:w-full"><Link href={`/reserve?service=${service.id}`} aria-label={`${service.name} 예약하기`}>예약하기</Link></Button>}
      </PriceList>
      {shop.priceNote ? <p className="mt-6 max-w-2xl text-body text-pretty text-soft-foreground">{shop.priceNote}</p> : null}
      <div className="mt-20 grid gap-16 md:mt-36 md:grid-cols-2 md:gap-14 lg:gap-20">
        <section>
          <h2 className={sectionTitle}>옆머리 길이별 추천 커트 주기</h2>
          <dl className="mt-7 border-t-2 border-foreground md:mt-10">
            {shop.sides.map(({ mm, weeks }) => (
              <div key={mm} className="flex items-baseline justify-between border-b border-foreground/20 py-4 text-title-lg tabular-nums"><dt className="font-normal">옆머리 {mm}mm</dt><dd className="font-medium">{weeks}주마다</dd></div>
            ))}
          </dl>
        </section>
        {shop.cancelNote ? (
          <section>
            <h2 className={sectionTitle}>예약 변경·취소</h2>
            <p className="mt-7 border-t-2 border-foreground pt-5 text-body text-pretty md:mt-10 md:text-title-lg md:leading-relaxed md:font-normal">{shop.cancelNote}</p>
            <Button asChild variant="outline" className="mt-7 h-12 border-foreground bg-transparent px-6 text-body font-medium"><Link href="/booking">예약 확인하기</Link></Button>
          </section>
        ) : null}
      </div>
    </div>
  )
}

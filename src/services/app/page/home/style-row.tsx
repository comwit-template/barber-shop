'use client'

import Link from 'next/link'
import type { Shop } from '@/lib/shop'
import { cn } from '@/lib/utils'
import { container, sectionTitle, StyleCard, textLink } from '@/services/app/_components'

export function StyleRow({ shop }: { shop: Shop }) {
  return (
    <section className="pt-24 md:pt-44">
      <div className={cn(container, 'flex items-end justify-between gap-6')}>
        <h2 className={sectionTitle}>사진으로 고르면<br />옆머리 길이도 정해져요</h2>
        <Link href="/styles" className={cn(textLink, 'shrink-0')}>모두 보기</Link>
      </div>
      <ul className="no-scrollbar mt-8 flex gap-4 overflow-x-auto px-5 md:mt-14 md:gap-6 md:px-10">
        {shop.styles.map((style) => (
          <li key={style.id} className="w-[64vw] shrink-0 md:w-[max(18rem,24.5vw)]"><StyleCard style={style} sizes="(min-width: 768px) 25vw, 64vw" /></li>
        ))}
      </ul>
    </section>
  )
}

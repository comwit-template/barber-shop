'use client'

import { cn } from '@/lib/utils'
import { container, pageTitle, StyleCard } from '@/services/app/_components'
import { useShop } from '@/services/app/state/shop'

export default function Styles() {
  const view = useShop((state) => ({ view: state.view.suspend() })).view.data
  if (!view) return null
  return (
    <div className={cn(container, 'pt-8 pb-24 md:pt-16 md:pb-44')}>
      <h1 className={pageTitle}>스타일</h1>
      <p className="mt-4 max-w-3xl text-body text-pretty text-soft-foreground md:mt-6 md:text-title-lg md:font-normal">사진을 누르면 그 머리에 맞는 옆머리 길이로 시각을 골라요. 길이는 나중에 바꿀 수 있어요.</p>
      <ul className="mt-9 grid grid-cols-2 gap-x-4 gap-y-10 md:mt-16 md:grid-cols-3 md:gap-x-6 md:gap-y-20">
        {view.shop.styles.map((style, index) => (
          <li key={style.id}><StyleCard style={style} full eager={index < 3} sizes="(min-width: 768px) 33vw, 50vw" /></li>
        ))}
      </ul>
    </div>
  )
}

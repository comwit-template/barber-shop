'use client'

import Link from 'next/link'
import { useState } from 'react'
import { focusRing } from '@/lib/interaction'
import { Button } from '@/lib/components/ui/button'
import { cn } from '@/lib/utils'
import { container, pageTitle, Photo, sectionTitle, SidePicker, toothButton } from '@/services/app/_components'
import { useShop } from '@/services/app/state/shop'

/** 다섯 길이를 한 사람의 사진으로 견준다. 아래에는 길이마다 다시 올 때와 어울리는 머리를 적는다. */
export default function Sides() {
  const view = useShop((state) => ({ view: state.view.suspend() })).view.data
  const [mm, setMm] = useState<number | null>(null)
  if (!view) return null
  const { sides, styles } = view.shop
  const value = sides.find((side) => side.mm === mm) ?? sides[Math.floor(sides.length / 2)]
  return (
    <div className="pt-8 pb-24 md:pt-16 md:pb-44">
      <div className={container}>
        <h1 className={pageTitle}>옆머리 길이</h1>
        <div className="mt-8 md:mt-14">
          <SidePicker sides={sides} value={value} onChange={(side) => setMm(side.mm)} eager>
            <Button asChild className={cn(toothButton, 'mt-7 max-md:w-full')}><Link href={`/reserve?mm=${value.mm}`}>{value.mm}mm로 예약 시간 선택</Link></Button>
          </SidePicker>
        </div>
      </div>
      <section className="pt-20 md:pt-40">
        <h2 className={cn(container, sectionTitle)}>길이별 사진 비교</h2>
        <ul className="no-scrollbar mt-8 flex overflow-x-auto md:mt-14">
          {sides.map((side) => {
            const fits = styles.filter((style) => style.mm === side.mm)
            return (
              <li key={side.mm} className="w-[62vw] shrink-0 md:w-auto md:min-w-[14rem] md:flex-1">
                <Link href={`/reserve?mm=${side.mm}`} className={cn('group block', focusRing)}>
                  <Photo image={side.image} alt={`옆머리를 ${side.mm}mm로 자른 옆모습`} sizes="(min-width: 768px) 20vw, 62vw" className="aspect-square w-full" />
                  <span className="block px-5 pt-5">
                    <span className="block text-[2.25rem] leading-none font-medium tracking-[-0.05em] tabular-nums underline-offset-8 group-hover:underline md:text-[3rem]">{side.mm}<span className="ml-1 text-title-lg tracking-normal">mm</span></span>
                    <span className="mt-4 block text-body text-pretty">{side.line}</span>
                    <span className="mt-3 block text-label text-soft-foreground">{side.weeks}주마다</span>
                    {fits.length ? <span className="block text-label text-pretty text-soft-foreground">{fits.map(({ name }) => name).join(', ')}</span> : null}
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}

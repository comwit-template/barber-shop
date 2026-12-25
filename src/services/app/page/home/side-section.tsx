'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Button } from '@/lib/components/ui/button'
import { cn } from '@/lib/utils'
import { container, sectionTitle, SidePicker, textLink, toothButton, type Draft } from '@/services/app/_components'

export function SideSection({ draft }: { draft: Draft }) {
  const { sides } = draft.shop
  const [mm, setMm] = useState(sides[Math.floor(sides.length / 2)].mm)
  const value = sides.find((side) => side.mm === mm) ?? sides[0]
  return (
    <section className="pt-20 md:pt-40">
      <div className={container}>
        <h2 className={cn(sectionTitle, 'mb-8 md:mb-14')}>옆머리는 몇 mm로 할까요</h2>
        <SidePicker sides={sides} value={value} onChange={(side) => setMm(side.mm)}>
          <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-2">
            <Button asChild className={cn(toothButton, 'max-md:w-full')}><Link href={`/reserve?service=${draft.work.service.cut ? draft.work.service.id : (draft.shop.services.find(({ cut }) => cut)?.id ?? '')}&mm=${value.mm}`}>{value.mm}mm로 시각 고르기</Link></Button>
            <Link href="/sides" className={textLink}>길이마다 나란히 보기</Link>
          </div>
        </SidePicker>
      </div>
    </section>
  )
}

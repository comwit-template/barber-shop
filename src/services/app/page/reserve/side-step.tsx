'use client'

import { Button } from '@/lib/components/ui/button'
import { cn } from '@/lib/utils'
import { container, SidePicker, stepTitle, toothButton, type Draft } from '@/services/app/_components'

export function SideStep({ draft }: { draft: Draft }) {
  const { shop, work, go } = draft
  const value = work.side ?? shop.sides[Math.floor(shop.sides.length / 2)]
  return (
    <div className={container}>
      <h2 className={cn(stepTitle, 'mb-6 md:mb-10')}>옆머리는 얼마나 남길까요?</h2>
      <SidePicker sides={shop.sides} value={value} onChange={(side) => go({ mm: side.mm })} eager>
        <div className="mt-7 flex flex-wrap gap-3">
          <Button type="button" className={cn(toothButton, 'max-md:w-full md:min-w-60')} onClick={() => go({ mm: value.mm, step: 'person' }, 'push')}>{value.mm}mm로 계속하기</Button>
          <Button type="button" variant="outline" className="h-14 border-foreground bg-transparent px-6 text-body font-medium max-md:w-full" onClick={() => go({ mm: null, step: 'person' }, 'push')}>방문 후 정하기</Button>
        </div>
      </SidePicker>
    </div>
  )
}

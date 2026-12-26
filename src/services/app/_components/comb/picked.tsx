'use client'

import Link from 'next/link'
import { clock, dayLabel } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { Checkbox } from '@/lib/components/ui/checkbox'
import { Label } from '@/lib/components/ui/label'
import { Skeleton } from '@/lib/components/ui/skeleton'
import { won } from '@/lib/shop'
import { cn } from '@/lib/utils'
import { AgainPick } from '../again-pick'
import { toothButton } from '../styles'
import type { Draft } from '../use-draft'

/** 고른 시각과 값, 그리고 몇 주 뒤 같은 시각. 휴대폰에서는 화면 아래에 붙어 빗을 내려도 늘 보인다. */
export function Picked({ draft, action }: { draft: Draft; action: string }) {
  const { barber, start, work, steps, again, second, link, go } = draft
  if (!barber || start === null) return <Skeleton className="h-28 w-full bg-foreground/6 max-md:mt-6 md:h-36" />
  const after = steps[1]
  return (
    <div className="contents gap-10 md:grid md:grid-cols-2">
      <div className="picked-bar xl:flex xl:items-end xl:justify-between xl:gap-4">
        {again?.state === 'open' ? (
          <Label className="flex min-h-11 basis-full items-center gap-3 text-label font-medium tabular-nums md:hidden">
            <Checkbox checked={second !== null} onCheckedChange={(on) => go({ next: on === true ? 'same' : null })} className="size-5 rounded-[3px] border-foreground" />
            재방문 추가 · {again.weeks}주 뒤 {dayLabel(again.day)} {clock(again.start)}
          </Label>
        ) : null}
        <div className="min-w-0 md:block">
          <p className="text-[1.5rem] leading-none font-medium tracking-[-0.05em] whitespace-nowrap tabular-nums md:-ml-[0.05em] md:text-[clamp(2.5rem,min(4.25vw,7svh),4.5rem)]">{clock(start)} – {clock(start + work.minutes)}</p>
          <p className="mt-1.5 truncate text-label text-soft-foreground md:mt-3 md:text-body">{barber.name}, {work.service.name} <span className="font-medium text-foreground tabular-nums">{second ? '회당 ' : ''}{won(work.price)}</span></p>
        </div>
        <Button asChild className={cn(toothButton, 'shrink-0 max-md:h-12 max-md:px-4 md:mt-6 xl:min-w-52')}>
          <Link href={link(after)}><span className="max-md:hidden">{action}</span><span className="md:hidden">이 시간으로 계속</span><span aria-hidden="true" className="max-xl:hidden">→</span></Link>
        </Button>
      </div>
      <AgainPick draft={draft} className={cn('max-md:px-5 max-md:pt-7', again?.state === 'open' && 'max-md:hidden')} />
      <p className="sr-only" aria-live="polite">{`${draft.day ? dayLabel(draft.day) : ''} ${clock(start)} ${barber.name}`}</p>
    </div>
  )
}

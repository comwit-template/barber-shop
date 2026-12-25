'use client'

import { useId } from 'react'
import { clock, dayLabel } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { Checkbox } from '@/lib/components/ui/checkbox'
import { Label } from '@/lib/components/ui/label'
import type { Again } from '@/lib/shop'
import { cn } from '@/lib/utils'
import type { Draft } from './use-draft'

const WHY: Record<Exclude<Again['state'], 'open'>, string> = {
  taken: '그 시각은 이미 찼어요. 가까운 자리는 이래요.',
  off: '그날은 바버가 쉬어요. 가까운 자리는 이래요.',
  later: '',
}

/** 몇 주 뒤 같은 요일, 같은 시각을 먼저 권하고 이번 예약과 함께 잡게 한다. */
export function AgainPick({ draft, className }: { draft: Draft; className?: string }) {
  const { again, second, go } = draft
  const id = useId()
  if (!again) return null
  const { weeks, day, start, state, opensOn, others } = again
  return (
    <section aria-label="다음에 올 자리" className={cn('min-w-0', className)}>
      <h3 className="text-label text-soft-foreground md:text-body">{weeks}주 뒤 같은 시각</h3>
      <p className={cn('mt-1.5 text-[1.5rem] leading-tight font-medium tracking-[-0.04em] tabular-nums md:text-[clamp(1.75rem,2.8vw,2.5rem)]', state !== 'open' && 'text-muted-foreground')}>{dayLabel(day)} {clock(start)}</p>
      {state === 'open' ? (
        <Label htmlFor={id} className="mt-2 flex min-h-11 w-fit cursor-pointer items-center gap-3 text-body font-medium">
          <Checkbox id={id} checked={second !== null} onCheckedChange={(on) => go({ next: on === true ? 'same' : null })} className="size-5 rounded-[3px] border-foreground" />
          이 자리도 함께 잡기
        </Label>
      ) : state === 'later' ? (
        <p className="mt-2 text-body text-soft-foreground">{opensOn ? `${dayLabel(opensOn)}부터 예약할 수 있어요.` : ''}</p>
      ) : (
        <>
          <p className="mt-2 text-body text-soft-foreground">{others.length ? WHY[state] : '가까운 날에도 자리가 없어요. 다녀가신 뒤에 다시 골라 주세요.'}</p>
          <ul className="mt-2.5 flex flex-wrap gap-2">
            {others.map((slot) => {
              const on = second?.day === slot.day && second.start === slot.start
              return (
                <li key={slot.day}>
                  <Button type="button" variant="plain" size="none" aria-pressed={on} onClick={() => go({ next: on ? null : slot })} className={cn('h-11 rounded-[3px] border px-4 text-label font-medium tabular-nums', on ? 'border-foreground bg-foreground text-background' : 'border-foreground/45 hover:border-foreground')}>
                    {dayLabel(slot.day)} {clock(slot.start)}
                  </Button>
                </li>
              )
            })}
          </ul>
        </>
      )}
    </section>
  )
}

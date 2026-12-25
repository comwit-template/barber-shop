'use client'

import { useState } from 'react'
import { clock, dayLabel } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { canDo, spanLabel, won } from '@/lib/shop'
import { cn } from '@/lib/utils'
import { container } from '../styles'
import type { Draft } from '../use-draft'
import { Comb } from './comb'
import { DayPick } from './day-pick'
import { Picked } from './picked'

/**
 * 날짜, 바버, 할 일을 고르고 빗살로 시각을 잡는 판. 첫 화면과 예약 화면이 함께 쓴다.
 * 아래에는 고른 시각과 몇 주 뒤 같은 시각이 나온다.
 */
export function CombBoard({ draft, failed, action = '예약하기' }: { draft: Draft; failed: string | null; action?: string }) {
  const { shop, barbers, barber, day, work, start, starts, teeth, ready, go } = draft
  const [short, setShort] = useState<string | null>(null)
  const pick = (change: Parameters<typeof go>[0]) => {
    setShort(null)
    go(change)
  }
  return (
    <>
      <div className={cn(container, 'grid gap-x-10 gap-y-3 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:gap-y-6')}>
        <DayPick draft={draft} onPick={(next) => pick({ day: next })} />
        <div className="min-w-0 max-lg:md:flex max-lg:md:flex-wrap max-lg:md:gap-x-12">
          <Choice label="바버" className="lg:justify-end">
            {barbers.map((item) => {
              const able = canDo(item, work.service)
              return (
                <Option key={item.id} on={item.id === barber?.id} disabled={!able} hint={able ? undefined : `${work.service.name}은 하지 않아요`} onClick={() => pick({ barber: item.slug, ...(day ? { day } : {}) })} className="text-[1.25rem] tracking-[-0.03em] md:text-[1.75rem]">
                  {item.name}
                </Option>
              )
            })}
          </Choice>
          <Choice label="할 일" className="lg:mt-1 lg:justify-end">
            {shop.services.map((service) => (
              <Option key={service.id} on={service.id === work.service.id} onClick={() => pick({ service: service.id, ...(day ? { day } : {}) })} className="text-body md:text-[1.0625rem]">
                {service.name}
                <span className="ml-1.5 text-label font-normal text-muted-foreground tabular-nums">{spanLabel(service.minutes)}<span className="max-xl:hidden">, {won(service.price)}</span></span>
              </Option>
            ))}
          </Choice>
        </div>
      </div>

      <div className="relative mt-5 md:mt-[clamp(1.25rem,4svh,2.5rem)] md:px-5">
        <Comb
          name={shop.name}
          teeth={teeth}
          minutes={work.minutes}
          start={start}
          label={`${day ? dayLabel(day) : '오늘'} ${barber?.name ?? ''} 시각 고르기`}
          onPick={(at) => pick({ at, ...(day ? { day } : {}), ...(barber ? { barber: barber.slug } : {}) })}
          onShort={(at) => setShort(`${clock(at)}부터는 ${spanLabel(work.minutes)}이 이어지지 않아요. 다른 빗살을 골라 주세요.`)}
        />
      </div>

      <div className={cn(container, 'contents pt-[clamp(1rem,4svh,2.5rem)] md:block')}>
        {failed ? <p role="alert" className="px-5 pt-5 text-body text-destructive md:px-0 md:pt-0">{failed}</p> : null}
        <p aria-live="polite" className={cn('text-body font-medium', short ? 'px-5 pt-5 md:mb-4 md:px-0 md:pt-0' : 'sr-only')}>{short}</p>
        {ready && !starts.length ? <NoSeat draft={draft} onPick={pick} /> : <Picked draft={draft} action={action} />}
      </div>
    </>
  )
}

/** 그날 앉을 자리가 없을 때. 같은 바버의 다음 날과, 같은 날의 다른 바버를 권한다. */
function NoSeat({ draft, onPick }: { draft: Draft; onPick(change: Parameters<Draft['go']>[0]): void }) {
  const { barber, day, days, work } = draft
  const next = days?.find((item) => day && item.day > day && item.state === 'open') ?? days?.find(({ state }) => state === 'open')
  return (
    <div className="picked-bar gap-4 max-md:pt-4 md:flex md:items-end md:justify-between">
      <p className="text-title-lg leading-snug font-medium tracking-[-0.035em] md:text-[2.25rem]">
        {day ? dayLabel(day) : ''}에는 {barber?.name}의<br />{spanLabel(work.minutes)} 자리가 남아 있지 않아요
      </p>
      {next ? <Button type="button" variant="outline" className="h-12 border-foreground bg-transparent px-5 text-body font-medium md:h-14 md:px-6" onClick={() => onPick({ day: next.day, ...(barber ? { barber: barber.slug } : {}) })}>{dayLabel(next.day)} 보기</Button> : null}
    </div>
  )
}

function Choice({ label, className, children }: { label: string; className?: string; children: React.ReactNode }) {
  return <div role="radiogroup" aria-label={label} className={cn('no-scrollbar -mx-5 flex gap-5 overflow-x-auto px-5 md:mx-0 md:gap-7 md:px-0', className)}>{children}</div>
}
function Option({ on, disabled, hint, onClick, className, children }: { on: boolean; disabled?: boolean; hint?: string; onClick(): void; className?: string; children: React.ReactNode }) {
  return (
    <Button type="button" variant="plain" size="none" role="radio" aria-checked={on} disabled={disabled} title={hint} onClick={onClick} className={cn('h-11 rounded-none border-b-2 font-medium disabled:opacity-35', on ? 'border-foreground' : 'border-transparent text-soft-foreground hover:text-foreground', className)}>
      {children}
    </Button>
  )
}

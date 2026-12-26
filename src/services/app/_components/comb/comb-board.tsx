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
export function CombBoard({ draft, failed, action = '선택한 시간으로 계속하기' }: { draft: Draft; failed: string | null; action?: string }) {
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
                <Option key={item.id} on={item.id === barber?.id} disabled={!able} hint={able ? undefined : `${work.service.name} 예약 불가`} onClick={() => pick({ barber: item.slug, ...(day ? { day } : {}) })} className="text-[1.25rem] tracking-[-0.03em] md:text-[1.75rem]">
                  {item.name}
                </Option>
              )
            })}
          </Choice>
          <Choice label="서비스" className="max-md:justify-between max-md:gap-2 lg:mt-1 lg:justify-end">
            {shop.services.map((service) => (
              <Option key={service.id} on={service.id === work.service.id} onClick={() => pick({ service: service.id, ...(day ? { day } : {}) })} className="max-xl:h-auto max-xl:flex-col max-xl:gap-0.5 max-xl:py-1.5 max-md:flex-1 text-body md:text-[1.0625rem]">
                {service.name}
                <span className="text-label font-normal text-soft-foreground tabular-nums max-md:text-[0.8125rem] xl:ml-1.5">{spanLabel(service.minutes)}<span className="max-xl:block"><span className="max-xl:hidden">, </span>{won(service.price)}</span></span>
              </Option>
            ))}
          </Choice>
        </div>
      </div>

      <p className={cn(container, 'mt-3 text-label text-soft-foreground md:mt-4')}>빗살을 눌러 시작 시간을 선택하세요.</p>
      <div className="relative mt-2 md:mt-3 md:px-5">
        <Comb
          name={shop.name}
          teeth={teeth}
          minutes={work.minutes}
          start={start}
          label={`${day ? dayLabel(day) : '오늘'} ${barber?.name ?? ''} 예약 시간 선택`}
          onPick={(at) => pick({ at, ...(day ? { day } : {}), ...(barber ? { barber: barber.slug } : {}) })}
          onShort={(at) => setShort(`${clock(at)}부터는 ${spanLabel(work.minutes)} 동안 비어 있지 않습니다. 다른 시간을 선택해 주세요.`)}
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
        {day ? dayLabel(day) : ''} {barber?.name}<br />{work.service.name} 예약 가능한 시간이 없습니다.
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

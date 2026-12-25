'use client'

import { useState } from 'react'
import { clock, type Minute } from '@/lib/booking'
import { inPick, nextTooth, toothLabel, type Tooth } from '@/lib/shop'
import { cn } from '@/lib/utils'
import { CombLight, GuardTooth, ToothShape } from './tooth'

type CombProps = {
  /** 빗등에 새기는 이름 */
  name: string
  teeth: Tooth[]
  /** 고른 일에 걸리는 시간. 이만큼의 살이 함께 들린다. */
  minutes: number
  start: Minute | null
  /** 화면 읽기가 읽는 말. 12월 26일 (토) 강무진, 시각 고르기 */
  label: string
  onPick(start: Minute): void
  /** 이어진 살이 모자란 시각을 눌렀을 때 */
  onShort(start: Minute): void
}

/**
 * 하루가 빗 하나고 살 하나가 예약 간격이다. 살마다 시각 단추라서 누르기와 자판으로 모두 고른다.
 * 넓은 화면은 빗이 가로로 놓이고, 휴대폰은 세로로 서서 시각이 아래로 이어진다.
 */
export function Comb({ name, teeth, minutes, start, label, onPick, onShort }: CombProps) {
  const [over, setOver] = useState<Minute | null>(null)
  const able = teeth.filter(({ canStart }) => canStart)
  /** 탭 키로 들어올 때 멈추는 살 하나. 나머지는 화살표로 옮긴다. */
  const stop = start ?? able[0]?.start ?? null

  function move(event: React.KeyboardEvent<HTMLElement>) {
    const from = Number((event.target as HTMLElement).dataset.start)
    if (Number.isNaN(from)) return
    const to =
      event.key === 'ArrowRight' || event.key === 'ArrowDown' ? nextTooth(teeth, from, 1)
      : event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? nextTooth(teeth, from, -1)
      : event.key === 'Home' ? (able[0]?.start ?? null)
      : event.key === 'End' ? (able.at(-1)?.start ?? null)
      : undefined
    if (to === undefined) return
    event.preventDefault()
    if (to !== null) event.currentTarget.querySelector<HTMLButtonElement>(`button[data-start="${to}"]`)?.focus()
  }

  return (
    <div className="comb relative flex md:block" style={{ '--teeth': teeth.length } as React.CSSProperties}>
      <CombLight />
      <div aria-hidden="true" className="comb-spine relative z-raised flex shrink-0 justify-center max-md:w-[5.25rem] md:items-center">
        <span lang="en" className="comb-name font-serif whitespace-nowrap">{name}</span>
      </div>
      <div role="group" aria-label={label} onKeyDown={move} onPointerLeave={() => setOver(null)} className="flex min-w-0 flex-1 flex-col md:h-[var(--tooth-length)] md:flex-row">
        <GuardTooth end="first" />
        {teeth.map((tooth) => {
          const lifted = inPick(tooth, start, minutes)
          const raised = !lifted && inPick(tooth, over, minutes)
          const gone = tooth.state === 'taken' || tooth.state === 'off'
          const short = tooth.state === 'free' && !tooth.canStart
          const first = tooth.start === start
          return (
            <button
              key={tooth.start}
              type="button"
              data-start={tooth.start}
              data-state={tooth.state}
              disabled={gone || tooth.state === 'past'}
              aria-disabled={short || undefined}
              aria-pressed={first}
              aria-label={toothLabel(tooth, minutes)}
              tabIndex={tooth.start === stop ? 0 : -1}
              onPointerEnter={(event) => event.pointerType === 'mouse' && setOver(tooth.canStart ? tooth.start : null)}
              onClick={() => (tooth.canStart ? onPick(tooth.start) : onShort(tooth.start))}
              className={cn('comb-tooth group/tooth relative flex min-h-0 min-w-0 flex-1 outline-none max-md:h-8 max-md:flex-none', tooth.canStart ? 'cursor-pointer' : 'cursor-default', lifted && 'is-lifted', raised && 'is-raised', gone && 'is-gone')}
            >
              <span className="comb-move comb-shape absolute inset-0 max-md:right-14">
                <ToothShape look="whole" className={cn('comb-whole', (gone || tooth.state === 'past') && 'opacity-0')} />
                {gone ? <ToothShape look="gone" /> : tooth.state === 'past' ? <ToothShape look="dim" /> : null}
              </span>
              <span className={cn('comb-time absolute tabular-nums', lifted ? 'font-semibold text-foreground' : tooth.canStart ? 'text-foreground' : 'text-muted-foreground', gone && 'opacity-55')}>{clock(tooth.start)}</span>
            </button>
          )
        })}
        <GuardTooth end="last" />
      </div>
    </div>
  )
}

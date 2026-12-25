'use client'

import { Button } from '@/lib/components/ui/button'
import type { Side } from '@/lib/shop'
import { cn } from '@/lib/utils'
import { Photo } from './photo'

/**
 * 옆머리 길이 고르기. 같은 사람의 사진이 길이만 바뀌므로, 고를 때마다 같은 자리에서 머리가 자라는 것처럼 보인다.
 * 단추에는 그 길이만큼의 머리카락이 서 있다.
 */
export function SidePicker({ sides, value, onChange, children, eager }: { sides: Side[]; value: Side; onChange(side: Side): void; children?: React.ReactNode; eager?: boolean }) {
  return (
    <div className="grid gap-6 md:grid-cols-2 md:gap-14 lg:gap-20">
      <div className="relative aspect-square overflow-hidden bg-secondary max-md:-mx-5">
        {sides.map((side) => (
          <Photo key={side.mm} image={side.image} alt={side.mm === value.mm ? `옆머리를 ${side.mm}mm로 자른 옆모습` : ''} eager={eager && side.mm === value.mm} sizes="(min-width: 768px) 50vw, 100vw" className={cn('absolute inset-0 size-full bg-transparent transition-opacity duration-slower', side.mm === value.mm ? 'opacity-100' : 'opacity-0')} />
        ))}
      </div>
      <div className="flex min-w-0 flex-col justify-between gap-8">
        <div aria-live="polite">
          <p className="flex items-baseline leading-[0.8] font-medium tracking-[-0.07em] tabular-nums"><span className="text-[7rem] md:text-[clamp(9rem,17vw,17rem)]">{value.mm}</span><span className="ml-3 text-[2rem] tracking-[-0.03em] md:text-[3.5rem]">mm</span></p>
          <p className="mt-6 max-w-md text-title-lg font-normal text-pretty md:mt-9 md:text-[1.375rem] md:leading-normal">{value.line}</p>
          <p className="mt-1.5 text-body text-soft-foreground md:text-title-lg md:font-normal">{value.weeks}주 뒤에 다시 오시면 이 길이가 이어져요.</p>
        </div>
        <div>
          <div role="radiogroup" aria-label="옆머리 길이" className="flex items-end border-b-2 border-foreground">
            {sides.map((side) => {
              const on = side.mm === value.mm
              return (
                <Button key={side.mm} type="button" variant="plain" size="none" role="radio" aria-checked={on} aria-label={`${side.mm}mm`} onClick={() => onChange(side)} className={cn('relative flex h-32 min-w-0 flex-1 flex-col items-center justify-end gap-0 rounded-none', on ? '' : 'text-foreground/45 hover:text-foreground')}>
                  <span className={cn('mb-3 text-title-lg tabular-nums', on ? 'font-semibold' : 'font-medium')}>{side.mm}</span>
                  <span aria-hidden="true" className="flex w-full items-end justify-center gap-[3px]" style={{ height: `calc(${side.mm} * 0.34rem)` }}>
                    {Array.from({ length: 9 }, (_, index) => <span key={index} className={cn('h-full w-[2px] rounded-t-full bg-current', index > 5 && 'max-md:hidden')} />)}
                  </span>
                </Button>
              )
            })}
          </div>
          {children}
        </div>
      </div>
    </div>
  )
}

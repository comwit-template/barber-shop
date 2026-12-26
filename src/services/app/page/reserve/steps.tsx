'use client'

import { Button } from '@/lib/components/ui/button'
import { cn } from '@/lib/utils'
import { container, type Draft, type Step } from '@/services/app/_components'

const NAMES: Record<Step, string> = { time: '예약 시간', side: '옆머리', person: '예약자' }

/** 지금 어디인지 보여 주고, 지나온 단계로 돌아간다. */
export function Steps({ draft }: { draft: Draft }) {
  const { steps, step, go } = draft
  const now = steps.indexOf(step)
  return (
    <nav aria-label="예약 단계" className={container}>
      <ol className="flex gap-6">
        {steps.map((item, index) => (
          <li key={item}>
            <Button type="button" variant="plain" size="none" disabled={index >= now} aria-current={index === now ? 'step' : undefined} onClick={() => go({ step: item }, 'push')} className={cn('h-11 text-label disabled:opacity-100', index === now ? 'font-semibold underline decoration-1 underline-offset-8' : index < now ? '' : 'text-foreground/50')}>
              {NAMES[item]}
            </Button>
          </li>
        ))}
      </ol>
    </nav>
  )
}

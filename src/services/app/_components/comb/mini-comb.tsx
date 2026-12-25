import { clock } from '@/lib/booking'
import type { Tooth } from '@/lib/shop'
import { cn } from '@/lib/utils'

/** 하루를 손톱만 하게 줄인 빗. 얼마나 비었는지 한눈에 보이게만 하고 누르는 곳은 부르는 쪽이 감싼다. */
export function MiniComb({ teeth, className }: { teeth: Tooth[]; className?: string }) {
  const free = teeth.filter(({ state }) => state === 'free')
  return (
    <span role="img" aria-label={free.length ? `${clock(free[0].start)}부터 ${free.length}칸이 비어 있어요` : '비어 있는 칸이 없어요'} className={cn('block', className)}>
      <span className="block h-2 rounded-t-[4px] bg-foreground" />
      <span className="flex h-6 px-[1.5%]">
        {teeth.map(({ start, state }) => (
          <span key={start} className="flex flex-1 justify-center">
            {state === 'free' ? <span className="h-full w-[52%] rounded-b-full bg-foreground" /> : state === 'past' ? <span className="h-full w-[52%] rounded-b-full bg-foreground/25" /> : <span className="h-0.5 w-[52%] bg-foreground" />}
          </span>
        ))}
      </span>
    </span>
  )
}

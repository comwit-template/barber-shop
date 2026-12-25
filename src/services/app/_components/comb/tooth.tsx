import { cn } from '@/lib/utils'

/**
 * 빗살 하나의 그림. 넓은 화면은 아래로, 휴대폰은 오른쪽으로 뻗는다.
 * 뿌리는 옆 살과 이어지도록 벌어지고 끝은 둥글다. 칸의 크기에 맞춰 늘어난다.
 */
const DOWN = 'M0 0H100C88 1 82.500 5 81.500 14L75 184C74 195 65 200 50 200C35 200 26 195 25 184L18.500 14C17.500 5 12 1 0 0Z'
const DOWN_STUB = 'M19 0H81V4.500Q81 6 78 6H22Q19 6 19 4.500Z'
const RIGHT = 'M0 0V40C0.600 35.500 3 33.200 8 33L186 28.500C196 28 200 25 200 20C200 15 196 12 186 11.500L8 7C3 6.800 0.600 4.500 0 0Z'
const RIGHT_STUB = 'M0 7V33H3.500Q5 33 5 31V9Q5 7 3.500 7Z'

export type ToothLook = 'whole' | 'gone' | 'dim'

export function ToothShape({ look, className }: { look: ToothLook; className?: string }) {
  const gone = look === 'gone'
  const fill = (id: string) => (look === 'dim' ? 'var(--tooth-dim)' : `url(#${id})`)
  return (
    <>
      <svg aria-hidden="true" viewBox="0 0 100 200" preserveAspectRatio="none" className={cn('absolute inset-0 hidden size-full overflow-visible md:block', className)}>
        <path d={gone ? DOWN_STUB : DOWN} fill={fill('tooth-down')} />
        {look === 'whole' ? (
          <>
            <path d="M30 20C30 15 37 15 37 20L41 178C41 184 36.500 184 36 178Z" fill="url(#shine-down)" />
            <path d="M75 22L69.500 180C69 186 67 186 67.500 180L72 22C72 18 75 18 75 22Z" fill="url(#mint-down)" />
          </>
        ) : null}
      </svg>
      <svg aria-hidden="true" viewBox="0 0 200 40" preserveAspectRatio="none" className={cn('absolute inset-0 size-full overflow-visible md:hidden', className)}>
        <path d={gone ? RIGHT_STUB : RIGHT} fill={fill('tooth-right')} />
        {look === 'whole' ? (
          <>
            <path d="M10 10.500C6 10.500 6 13 10 13.200L180 16.200C186 16.300 186 14.600 180 14.400Z" fill="url(#shine-right)" />
            <path d="M12 30.800L182 26.600C187 26.400 187 25.400 182 25.600L12 29.400C8 29.500 8 30.900 12 30.800Z" fill="url(#mint-right)" />
          </>
        ) : null}
      </svg>
    </>
  )
}

/** 빗의 양 끝에서 살을 지키는 굵은 살. 시각이 아니라서 누를 수 없다. */
export function GuardTooth({ end }: { end: 'first' | 'last' }) {
  const last = end === 'last'
  return (
    <span aria-hidden="true" className="comb-shape relative mr-14 h-5 md:mr-0 md:h-full md:w-[clamp(1.25rem,3.4vw,3.25rem)]">
      <svg viewBox="0 0 60 200" preserveAspectRatio="none" className={cn('absolute inset-0 hidden size-full md:block', last && '-scale-x-100')}>
        <path d="M0 0H60C53 1 50 5 49.500 14L45 182C44 195 36 200 24 200C9 200 2 190 1 172Z" fill="url(#tooth-down)" />
        <path d="M9 10C9 5 14 5 14 10L16 172C16 179 12 179 11.500 172Z" fill="url(#shine-down)" />
      </svg>
      <svg viewBox="0 0 200 30" preserveAspectRatio="none" className={cn('absolute inset-0 size-full md:hidden', last && '-scale-y-100')}>
        <path d="M0 0V30C1 24 5 22.500 12 22L184 19C194 18.500 200 15 200 10C200 4 192 1 180 0.500Z" fill="url(#tooth-right)" />
        <path d="M8 5C4 5 4 7.500 8 7.500L172 8C178 8 178 6 172 5.800Z" fill="url(#shine-right)" />
      </svg>
    </span>
  )
}

/** 검고 윤이 나는 빗의 빛. 살마다 되풀이하지 않게 한 번만 정한다. */
export function CombLight() {
  const black = (
    <>
      <stop offset="0" stopColor="#040605" />
      <stop offset="0.24" stopColor="#0a0d0c" />
      <stop offset="0.38" stopColor="#2f3835" />
      <stop offset="0.5" stopColor="#101413" />
      <stop offset="0.72" stopColor="#070908" />
      <stop offset="1" stopColor="#1d2522" />
    </>
  )
  const fade = (color: string, top: number) => (
    <>
      <stop offset="0" stopColor={color} stopOpacity="0" />
      <stop offset="0.16" stopColor={color} stopOpacity={top} />
      <stop offset="0.6" stopColor={color} stopOpacity={top * 0.45} />
      <stop offset="1" stopColor={color} stopOpacity={top * 0.9} />
    </>
  )
  return (
    <svg aria-hidden="true" className="absolute size-0">
      <defs>
        <linearGradient id="tooth-down" x1="0.14" x2="0.86" y1="0" y2="0">{black}</linearGradient>
        <linearGradient id="tooth-right" x1="0" x2="0" y1="0.14" y2="0.86">{black}</linearGradient>
        <linearGradient id="shine-down" x1="0" x2="0" y1="0" y2="1">{fade('#ffffff', 0.72)}</linearGradient>
        <linearGradient id="shine-right" x1="0" x2="1" y1="0" y2="0">{fade('#ffffff', 0.72)}</linearGradient>
        <linearGradient id="mint-down" x1="0" x2="0" y1="0" y2="1">{fade('#cfe6da', 0.5)}</linearGradient>
        <linearGradient id="mint-right" x1="0" x2="1" y1="0" y2="0">{fade('#cfe6da', 0.5)}</linearGradient>
      </defs>
    </svg>
  )
}

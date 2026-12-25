import Link from 'next/link'
import type { Style } from '@/lib/shop'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { Photo } from './photo'

/** 스타일 한 장. 누르면 그 머리와 옆머리 길이로 시각을 고른다. */
export function StyleCard({ style, sizes, full, eager }: { style: Style; sizes: string; full?: boolean; eager?: boolean }) {
  return (
    <Link href={`/reserve?style=${style.id}`} className={cn('group block', focusRing)}>
      <span className="block overflow-hidden"><Photo image={style.image} alt={style.name} eager={eager} sizes={sizes} className="aspect-[4/5] w-full transition-transform duration-[1.1s] ease-out group-hover:scale-[1.025]" /></span>
      <span className="mt-4 flex items-baseline justify-between gap-3">
        <span className="text-title-lg font-medium tracking-[-0.03em] underline-offset-[6px] group-hover:underline md:text-[1.5rem]">{style.name}</span>
        <span className="shrink-0 text-label tabular-nums md:text-body">{style.mm}mm</span>
      </span>
      <span className="mt-1.5 block text-label text-pretty text-soft-foreground md:text-body">{style.line}</span>
      {full && style.care ? <span className="mt-3 block border-t border-foreground/20 pt-3 text-label text-pretty text-soft-foreground md:text-body"><span className="font-medium text-foreground">집에서는 </span>{style.care}</span> : null}
    </Link>
  )
}

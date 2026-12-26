import type { Service, Shop } from '@/lib/shop'
import { spanLabel, won } from '@/lib/shop'
import { cn } from '@/lib/utils'

/** 걸리는 시간만큼의 빗살. 30분이면 하나, 90분이면 셋이다. */
export function TeethCount({ service, step, className }: { service: Service; step: number; className?: string }) {
  return (
    <span aria-hidden="true" className={cn('inline-flex flex-col', className)}>
      <span className="h-1.5 rounded-t-[2px] bg-current" />
      <span className="flex gap-1.5 px-1">
        {Array.from({ length: Math.min(6, Math.round(service.minutes / step)) }, (_, index) => <span key={index} className="h-7 w-2 rounded-b-full bg-current" />)}
      </span>
    </span>
  )
}

export function PriceList({ shop, className, children }: { shop: Shop; className?: string; children?(service: Service): React.ReactNode }) {
  return (
    <ul className={cn('border-t-2 border-foreground', className)}>
      {shop.services.map((service) => (
        <li key={service.id} className="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-3 border-b border-foreground/20 py-6 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1.3fr)_auto_auto] md:gap-x-10 md:py-9">
          <h3 className="flex items-center gap-4 text-[1.75rem] leading-tight font-medium tracking-[-0.045em] md:gap-6 md:text-[3rem]">{service.name}<TeethCount service={service} step={shop.booking.step} /></h3>
          <p className="text-right text-[1.375rem] font-medium tracking-[-0.035em] whitespace-nowrap tabular-nums md:order-3 md:text-[2.25rem]">{won(service.price)}</p>
          <p className="text-body text-pretty text-soft-foreground max-md:col-span-2 md:order-2"><span className="font-medium text-foreground">{spanLabel(service.minutes)}</span>{service.line ? ` · ${service.line}` : null}</p>
          {children ? <div className="max-md:col-span-2 md:order-4">{children(service)}</div> : null}
        </li>
      ))}
    </ul>
  )
}

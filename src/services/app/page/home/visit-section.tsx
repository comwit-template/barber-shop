'use client'

import Link from 'next/link'
import type { Shop } from '@/lib/shop'
import { cn } from '@/lib/utils'
import { container, HoursTable, Photo, sectionTitle, textLink } from '@/services/app/_components'

/** 도구 세 가지와 들어오는 문. */
export function VisitSection({ shop }: { shop: Shop }) {
  const [door] = shop.space
  return (
    <>
      {shop.tools.length ? (
        <section className="pt-24 md:pt-44">
          <div className={container}>
            <h2 className={sectionTitle}>컷과 면도에 쓰는 도구</h2>
            <ul className="mt-8 grid gap-8 md:mt-14 md:grid-cols-3 md:gap-6">
              {shop.tools.map((tool) => (
                <li key={tool.name} className="max-md:grid max-md:grid-cols-[7.5rem_1fr] max-md:items-center max-md:gap-5">
                  <Photo image={tool.image} alt="" sizes="(min-width: 768px) 33vw, 120px" className="aspect-square w-full" />
                  <div className="md:mt-5">
                    <h3 className="text-title-lg font-medium md:text-[1.5rem] md:tracking-[-0.035em]">{tool.name}</h3>
                    <p className="mt-1 text-body text-pretty text-soft-foreground">{tool.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
      <section className="grid pt-24 md:grid-cols-[3fr_2fr] md:pt-44">
        <Photo image={door.image} alt={`${shop.koreanName} ${door.name}`} sizes="(min-width: 768px) 60vw, 100vw" className="aspect-[3/2] w-full" />
        <div className="flex flex-col justify-end px-5 py-10 md:px-10 md:py-0">
          <h2 className={sectionTitle}>오시는 길</h2>
          <p className="mt-5 text-body md:text-title-lg md:font-normal">{shop.location.address}</p>
          <HoursTable hours={shop.hours} className="mt-5" />
          <Link href="/location" className={cn(textLink, 'mt-2 self-start')}>찾아오는 법</Link>
        </div>
      </section>
    </>
  )
}

'use client'

import { useState } from 'react'
import Link from 'next/link'
import { CheckIcon, CopyIcon, ExternalLinkIcon, PhoneIcon } from '@comwit/ui/icons'
import { Button } from '@/lib/components/ui/button'
import { toast } from '@/lib/components/ui/toast'
import { cn } from '@/lib/utils'
import { container, HoursTable, pageTitle, Photo, sectionTitle } from '@/services/app/_components'
import { useShop } from '@/services/app/state/shop'

const outline = 'h-12 border-foreground bg-transparent px-5 text-body font-medium'

export default function Location() {
  const shop = useShop((state) => ({ view: state.view.suspend() }))
  if (!shop.view.data) return null
  const { location, contact, koreanName, hours, guides, space } = shop.view.data.shop
  const [door, ...rooms] = space
  return (
    <div className="pt-8 md:pt-16">
      <div className={cn(container, 'grid gap-8 md:grid-cols-[3fr_2fr] md:items-end md:gap-14')}>
        <h1 className={pageTitle}>오시는 길</h1>
        <div>
          <p className="text-title-lg font-medium tracking-[-0.03em] text-pretty md:text-[1.5rem]">{location.address}</p>
          <p className="mt-5 flex flex-wrap gap-2">
            <CopyButton text={location.address} />
            {location.mapUrl ? <Button asChild variant="outline" className={outline}><Link href={location.mapUrl} prefetch={false} target="_blank" rel="noreferrer"><ExternalLinkIcon /> 지도에서 열기</Link></Button> : null}
            <Button asChild variant="outline" className={outline}><a href={`tel:${contact.phone}`}><PhoneIcon /> {contact.phone}</a></Button>
          </p>
        </div>
      </div>
      <div className="mx-auto mt-10 max-w-[1680px] md:mt-16 md:px-10"><Photo image={door.image} alt={`${koreanName} ${door.name}`} eager sizes="(min-width: 768px) 94vw, 100vw" className="aspect-[3/2] w-full" /></div>
      <div className={cn(container, 'grid gap-16 pt-16 md:grid-cols-3 md:gap-10 md:pt-28')}>
        <section>
          <h2 className={cn(sectionTitle, 'md:text-[2rem]')}>찾아오는 법</h2>
          <Guides rows={[...location.guides, ...(door.text ? [{ title: door.name, text: door.text }] : [])]} />
        </section>
        <section>
          <h2 className={cn(sectionTitle, 'md:text-[2rem]')}>영업시간</h2>
          <HoursTable hours={hours} className="mt-6 border-t-2 border-foreground md:mt-8" />
        </section>
        <section>
          <h2 className={cn(sectionTitle, 'md:text-[2rem]')}>오시기 전에</h2>
          <Guides rows={guides} />
        </section>
      </div>
      <ul className={cn('grid gap-y-10 pt-20 pb-24 md:pt-36 md:pb-0', rooms.length > 1 && 'md:grid-cols-2')}>
        {rooms.map((scene) => (
          <li key={scene.name}>
            <Photo image={scene.image} alt={`${koreanName} ${scene.name}`} sizes="(min-width: 768px) 50vw, 100vw" className="aspect-[3/2] w-full" />
            <div className="px-5 pt-4 md:px-10 md:pt-6 md:pb-20">
              <h2 className="text-title-lg font-medium">{scene.name}</h2>
              {scene.text ? <p className="mt-1 text-body text-pretty text-soft-foreground">{scene.text}</p> : null}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Guides({ rows }: { rows: { title: string; text: string }[] }) {
  return (
    <dl className="mt-6 border-t-2 border-foreground md:mt-8">
      {rows.map(({ title, text }) => (
        <div key={title} className="border-b border-foreground/20 py-4">
          <dt className="text-body font-medium">{title}</dt>
          <dd className="mt-1 text-body text-pretty text-soft-foreground">{text}</dd>
        </div>
      ))}
    </dl>
  )
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <Button
      type="button"
      className="h-12 px-5 text-body font-medium"
      onClick={() =>
        navigator.clipboard.writeText(text).then(
          () => setCopied(true),
          () => toast.error('복사하지 못했어요. 주소를 길게 눌러 주세요.'),
        )
      }
    >
      {copied ? <CheckIcon /> : <CopyIcon />}
      {copied ? '복사했어요' : '주소 복사'}
    </Button>
  )
}

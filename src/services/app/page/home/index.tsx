'use client'

import type { ShopView } from '@/lib/shop'
import { useDraft, useVisits } from '@/services/app/_components'
import { useShop } from '@/services/app/state/shop'
import { BarberRow } from './barber-row'
import { Hero } from './hero'
import { PriceSection } from './price-section'
import { SideSection } from './side-section'
import { StyleRow } from './style-row'
import { VisitSection } from './visit-section'

export default function Home() {
  const shop = useShop((state) => ({ view: state.view.suspend() }))
  return shop.view.data ? <HomeSections view={shop.view.data as ShopView} /> : null
}

function HomeSections({ view }: { view: ShopView }) {
  const { calendar, failed } = useVisits()
  const draft = useDraft(view, calendar)
  return (
    <>
      <Hero shop={view.shop} draft={draft} failed={failed} />
      <SideSection draft={draft} />
      <StyleRow shop={view.shop} />
      <BarberRow view={view} calendar={calendar} />
      <PriceSection shop={view.shop} />
      <VisitSection shop={view.shop} />
    </>
  )
}

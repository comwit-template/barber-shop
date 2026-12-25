'use client'

import { Skeleton } from '@/lib/components/ui/skeleton'
import { AdminPage, AdminPageHeader } from '@/services/admin/_components'
import { useAdminShop } from '@/services/admin/state/shop'
import { ShopForm } from './shop-form'

export default function AdminShop() {
  const shop = useAdminShop((state) => ({ content: state.content.load(), busy: state.busy, actions: state.actions }))
  const { data, isError, error } = shop.content
  return (
    <AdminPage width="4xl">
      <AdminPageHeader title="바버숍 정보" />
      {isError ? <p role="alert" className="text-body text-destructive">{error}</p> : null}
      {data ? <ShopForm key={JSON.stringify(data.questions.map(({ id }) => id))} initial={data} busy={shop.busy} onSave={shop.actions.save} /> : isError ? null : <Skeleton className="h-96 w-full rounded-card" />}
    </AdminPage>
  )
}

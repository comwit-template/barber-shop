'use client'

import { useState } from 'react'
import { Button } from '@/lib/components/ui/button'
import { Checkbox } from '@/lib/components/ui/checkbox'
import { Label } from '@/lib/components/ui/label'
import { shopSchema, questionsSchema, type Shop } from '@/lib/shop'
import { AdminSection, ImageField, PickChips, RowsEditor, TextInput } from '@/services/admin/_components'
import type { ShopContent, EditedQuestion } from '@/services/admin/state/shop'
import { CareSection } from './care-section'
import { BookingSection, HoursSection } from './hours-section'

/** 어느 묶음이 잘못됐는지 사람이 읽는 이름으로 알려 준다. */
const PLACES: Record<string, string> = {
  name: '첫 화면', koreanName: '첫 화면', cloth: '첫 화면', services: '하는 일과 가격', priceNote: '하는 일과 가격', sides: '옆머리 길이', styles: '스타일', tools: '도구',
  space: '공간 사진', hours: '영업시간과 쉬는 날', booking: '예약 받기', cancelNote: '예약 받기', guides: '오시기 전에', location: '오시는 길', contact: '연락처와 바버숍 정보',
}
const KINDS = { choice: '고르기', text: '적기' } as const
const filled = (list: string[]) => list.map((line) => line.trim()).filter(Boolean)

export function ShopForm({ initial, busy, onSave }: { initial: ShopContent; busy: boolean; onSave(content: ShopContent): Promise<void> }) {
  const [shop, setShop] = useState(initial.shop)
  const [questions, setQuestions] = useState<EditedQuestion[]>(initial.questions)
  const [error, setError] = useState<string | null>(null)
  const put = (change: Partial<Shop>) => {
    setError(null)
    setShop((now) => ({ ...now, ...change }))
  }
  /** 묶음 하나의 일부만 바꾼다. */
  const set = <K extends 'cloth' | 'hours' | 'booking' | 'location' | 'contact'>(key: K, change: Partial<Shop[K]>) => {
    setError(null)
    setShop((now) => ({ ...now, [key]: { ...now[key], ...change } }))
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    const parsed = shopSchema.safeParse(shop)
    if (!parsed.success) {
      const [issue] = parsed.error.issues
      return setError(`${PLACES[String(issue.path[0])] ?? ''}: ${issue.message}`)
    }
    const asked = questionsSchema.safeParse(questions.map((question) => ({ ...question, options: question.kind === 'choice' ? filled(question.options) : [] })))
    if (!asked.success) return setError(`예약할 때 묻는 것: ${asked.error.issues[0].message}`)
    setError(null)
    await onSave({ shop: parsed.data, questions: asked.data })
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <AdminSection title="첫 화면">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="영어 이름" value={shop.name} helperText="빗등에 금박으로 새기는 글자예요. 띄어쓰기까지 열 글자 안팎이 어울려요." onChange={(name) => put({ name })} />
          <TextInput label="한글 이름" value={shop.koreanName} onChange={(koreanName) => put({ koreanName })} />
          <ImageField label="빗 아래의 천 (가로 16:9)" image={shop.cloth.image} onChange={(image) => image && set('cloth', { image })} />
          <ImageField label="휴대폰의 천 (세로 9:16)" image={shop.cloth.mobileImage} onChange={(mobileImage) => mobileImage && set('cloth', { mobileImage })} />
        </div>
      </AdminSection>

      <HoursSection hours={shop.hours} onChange={(change) => set('hours', change)} />
      <BookingSection booking={shop.booking} cancelNote={shop.cancelNote} onChange={(change) => set('booking', change)} onNote={(cancelNote) => put({ cancelNote })} />
      <CareSection shop={shop} onChange={put} />

      <AdminSection title="예약할 때 묻는 것" description="이름과 전화번호, 하고 싶은 말은 늘 물어요.">
        <RowsEditor rows={questions} noun="질문" blank={() => ({ id: null, label: '', kind: 'choice' as const, options: ['', ''], required: false, shave: false })} onChange={setQuestions}>
          {(question, change) => (
            <>
              <TextInput label="질문" value={question.label} onChange={(label) => change({ label })} />
              <PickChips label="답하는 방법" options={Object.values(KINDS)} value={KINDS[question.kind]} onChange={(label) => change({ kind: label === KINDS.choice ? 'choice' : 'text' })} />
              {question.kind === 'choice' ? <TextInput label="고를 것" multiline helperText="한 줄에 하나씩 적어 주세요." value={question.options.join('\n')} onChange={(value) => change({ options: value.split('\n') })} /> : null}
              <div className="self-end">
                <Label className="flex min-h-11 items-center gap-2.5 text-label"><Checkbox checked={question.shave} onCheckedChange={(shave) => change(shave === true ? { shave: true, required: false } : { shave: false })} /> 면도하는 분에게만 묻기 (건강 정보에 따로 동의를 받아요)</Label>
                {question.shave ? null : <Label className="flex min-h-11 items-center gap-2.5 text-label"><Checkbox checked={question.required} onCheckedChange={(required) => change({ required: required === true })} /> 꼭 답해야 해요</Label>}
              </div>
            </>
          )}
        </RowsEditor>
      </AdminSection>

      <AdminSection title="공간 사진" description="첫 장은 들어오는 문이에요. 첫 화면 아래와 오시는 길에 크게 보여요.">
        <RowsEditor rows={shop.space} noun="사진" blank={() => ({ name: '', text: '', image: shop.space[0]?.image ?? shop.cloth.image })} onChange={(space) => put({ space })}>
          {(scene, change) => (
            <>
              <TextInput label="이름" value={scene.name} onChange={(name) => change({ name })} />
              <TextInput label="글" value={scene.text} onChange={(text) => change({ text })} />
              <ImageField label="사진 (가로 3:2)" image={scene.image} onChange={(image) => image && change({ image })} />
            </>
          )}
        </RowsEditor>
      </AdminSection>

      <AdminSection title="오시기 전에">
        <Guides rows={shop.guides} noun="안내" onChange={(guides) => put({ guides })} />
      </AdminSection>

      <AdminSection title="오시는 길">
        <TextInput label="주소" value={shop.location.address} onChange={(address) => set('location', { address })} />
        <TextInput label="지도 주소" value={shop.location.mapUrl} placeholder="https://" helperText="네이버나 카카오 지도의 공유 주소를 넣으면 지도 단추가 생겨요." onChange={(mapUrl) => set('location', { mapUrl })} />
        <Guides rows={shop.location.guides} noun="오는 방법" onChange={(guides) => set('location', { guides })} />
      </AdminSection>

      <AdminSection title="연락처와 바버숍 정보">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="전화" value={shop.contact.phone} onChange={(phone) => set('contact', { phone })} />
          <TextInput label="이메일" value={shop.contact.email} onChange={(email) => set('contact', { email })} />
          <TextInput label="대표" value={shop.contact.owner} onChange={(owner) => set('contact', { owner })} />
          <TextInput label="사업자등록번호" value={shop.contact.businessNumber} onChange={(businessNumber) => set('contact', { businessNumber })} />
          <TextInput label="이용사 면허" value={shop.contact.license} placeholder="제0000호" onChange={(license) => set('contact', { license })} />
          <TextInput label="영업신고" value={shop.contact.permit} placeholder="제0000-00000호" onChange={(permit) => set('contact', { permit })} />
          <TextInput label="인스타그램 주소" value={shop.contact.instagram} placeholder="https://" onChange={(instagram) => set('contact', { instagram })} />
        </div>
      </AdminSection>

      <div className="sticky bottom-0 z-sticky -mx-5 border-t border-border bg-background px-5 py-4 sm:-mx-8 sm:px-8">
        {error ? <p role="alert" className="mb-3 text-label text-destructive">{error}</p> : null}
        <Button type="submit" disabled={busy} className="h-12 w-full sm:w-48">{busy ? '저장하는 중…' : '저장'}</Button>
      </div>
    </form>
  )
}

function Guides({ rows, noun, onChange }: { rows: Shop['guides']; noun: string; onChange(rows: Shop['guides']): void }) {
  return (
    <RowsEditor rows={rows} noun={noun} blank={() => ({ title: '', text: '' })} onChange={onChange}>
      {(row, change) => (
        <>
          <TextInput label="제목" value={row.title} onChange={(title) => change({ title })} />
          <TextInput label="내용" multiline value={row.text} onChange={(text) => change({ text })} />
        </>
      )}
    </RowsEditor>
  )
}

'use client'

import { Checkbox } from '@/lib/components/ui/checkbox'
import { Label } from '@/lib/components/ui/label'
import type { Shop } from '@/lib/shop'
import { AdminSection, ImageField, NumberInput, PickChips, RowsEditor, TextInput } from '@/services/admin/_components'

const newId = () => crypto.randomUUID().slice(0, 8)

/** 하는 일, 옆머리 길이, 스타일. 첫 화면의 빗, 가격표, 예약이 모두 이 목록을 쓴다. */
export function CareSection({ shop, onChange }: { shop: Shop; onChange(change: Partial<Shop>): void }) {
  const { services, sides, styles, booking } = shop
  const lengths = sides.map(({ mm }) => `${mm}mm`)
  return (
    <>
      <AdminSection title="하는 일과 가격" description={`걸리는 시간만큼 빗살이 함께 들려요. 빗살 하나가 ${booking.step}분이니 ${booking.step}분씩 늘려 주세요.`}>
        <RowsEditor rows={services} noun="하는 일" blank={() => ({ id: newId(), name: '', line: '', minutes: booking.step, price: 0, cut: true, shave: false })} onChange={(rows) => onChange({ services: rows })}>
          {(row, change) => (
            <>
              <TextInput label="이름" value={row.name} onChange={(name) => change({ name })} />
              <TextInput label="한 줄 설명" value={row.line} onChange={(line) => change({ line })} />
              <NumberInput label="걸리는 시간" unit="분" value={row.minutes} helperText="감기, 말리기, 자리 정리까지 넣어 주세요." onChange={(minutes) => change({ minutes })} />
              <NumberInput label="가격" unit="원" value={row.price} onChange={(price) => change({ price })} />
              <Label className="flex min-h-11 items-center gap-2.5 text-label"><Checkbox checked={row.cut} onCheckedChange={(cut) => change({ cut: cut === true })} /> 머리를 잘라요 (옆머리 길이를 물어요)</Label>
              <Label className="flex min-h-11 items-center gap-2.5 text-label"><Checkbox checked={row.shave} onCheckedChange={(shave) => change({ shave: shave === true })} /> 면도를 해요 (상처와 약을 물어요)</Label>
            </>
          )}
        </RowsEditor>
        <TextInput label="가격표 아래에 적는 말" multiline value={shop.priceNote} onChange={(priceNote) => onChange({ priceNote })} />
      </AdminSection>

      <AdminSection title="옆머리 길이" description="같은 사람, 같은 빛, 같은 자리에서 길이만 바꾼 사진이 좋아요. 고른 길이의 주기에 맞춰 다음 자리를 권해요.">
        <RowsEditor rows={sides} noun="길이" blank={() => ({ mm: 0, line: '', weeks: booking.weeks, image: sides[0]?.image ?? shop.cloth.image })} onChange={(rows) => onChange({ sides: rows })}>
          {(row, change) => (
            <>
              <NumberInput label="길이" unit="mm" value={row.mm} onChange={(mm) => change({ mm })} />
              <NumberInput label="다시 오기 좋은 때" unit="주 뒤" value={row.weeks} onChange={(weeks) => change({ weeks })} />
              <div className="sm:col-span-2"><TextInput label="한 줄 설명" value={row.line} onChange={(line) => change({ line })} /></div>
              <ImageField label="옆모습 (정사각형)" image={row.image} onChange={(image) => image && change({ image })} />
            </>
          )}
        </RowsEditor>
      </AdminSection>

      <AdminSection title="스타일" description="위에 있는 것부터 첫 화면에 보여요. 사진을 고르면 그 옆머리 길이로 예약해요.">
        <RowsEditor rows={styles} noun="스타일" blank={() => ({ id: newId(), name: '', line: '', mm: sides[0]?.mm ?? 0, care: '', image: styles[0]?.image ?? shop.cloth.mobileImage })} onChange={(rows) => onChange({ styles: rows })}>
          {(row, change) => (
            <>
              <TextInput label="이름" value={row.name} onChange={(name) => change({ name })} />
              <PickChips label="옆머리 길이" options={lengths} value={`${row.mm}mm`} onChange={(label) => change({ mm: Number.parseInt(label, 10) })} />
              <div className="sm:col-span-2"><TextInput label="한 줄 설명" value={row.line} onChange={(line) => change({ line })} /></div>
              <div className="sm:col-span-2"><TextInput label="집에서 만지는 법" multiline value={row.care} onChange={(care) => change({ care })} /></div>
              <ImageField label="사진 (세로 4:5)" image={row.image} onChange={(image) => image && change({ image })} />
            </>
          )}
        </RowsEditor>
      </AdminSection>

      <AdminSection title="도구" description="첫 화면 아래쪽에 보여요. 모두 빼면 그 자리가 사라져요.">
        <RowsEditor rows={shop.tools} noun="도구" blank={() => ({ name: '', text: '', image: shop.tools[0]?.image ?? shop.cloth.image })} onChange={(tools) => onChange({ tools })}>
          {(row, change) => (
            <>
              <TextInput label="이름" value={row.name} onChange={(name) => change({ name })} />
              <TextInput label="글" value={row.text} onChange={(text) => change({ text })} />
              <ImageField label="사진 (정사각형)" image={row.image} onChange={(image) => image && change({ image })} />
            </>
          )}
        </RowsEditor>
      </AdminSection>
    </>
  )
}

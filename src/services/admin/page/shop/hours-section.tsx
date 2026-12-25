'use client'

import { clock, minuteOf, WEEKDAYS } from '@/lib/booking'
import { Checkbox } from '@/lib/components/ui/checkbox'
import { Label } from '@/lib/components/ui/label'
import { TextField } from '@/lib/components/ui/text-field'
import { TimePicker } from '@/lib/components/ui/time-picker'
import { STEPS, type Shop } from '@/lib/shop'
import { AdminSection, NumberInput, PickChips, RowsEditor, TextInput } from '@/services/admin/_components'

type Hours = Shop['hours']

/** 바버숍이 여는 시간, 점심시간, 쉬는 날. 바버의 시간표는 이 안에서만 열린다. */
export function HoursSection({ hours, onChange }: { hours: Hours; onChange(change: Partial<Hours>): void }) {
  return (
    <AdminSection title="영업시간과 쉬는 날" description="여기서 닫은 시간은 모든 바버의 예약이 함께 닫혀요.">
      <ul className="divide-y divide-border border-y border-border">
        {[1, 2, 3, 4, 5, 6, 0].map((day) => {
          const hour = hours.week[day]
          const change = (next: Partial<typeof hour>) => onChange({ week: hours.week.map((other, index) => (index === day ? { ...other, ...next } : other)) })
          return (
            <li key={day} className="grid min-h-15 items-center gap-x-4 gap-y-1 py-2 sm:grid-cols-[5.5rem_1fr_7rem]">
              <Label className="flex h-11 items-center gap-2.5 text-body"><Checkbox checked={hour.open} onCheckedChange={(open) => change({ open: open === true })} /> {WEEKDAYS[day]}</Label>
              {hour.open ? (
                <>
                  <span className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                    <TimePicker value={clock(hour.opensAt)} onChange={(value) => change({ opensAt: minuteOf(value) })} className="h-11 bg-card" />
                    <span aria-hidden="true">–</span>
                    <TimePicker value={clock(hour.closesAt)} onChange={(value) => change({ closesAt: minuteOf(value) })} className="h-11 bg-card" />
                  </span>
                  <Label className="flex h-11 items-center gap-2 text-label"><Checkbox checked={hour.lunch} onCheckedChange={(lunch) => change({ lunch: lunch === true })} /> 점심시간</Label>
                </>
              ) : (
                <span className="text-label text-muted-foreground">휴무</span>
              )}
            </li>
          )
        })}
      </ul>
      <div className="grid max-w-md grid-cols-2 gap-4">
        <TextField label="점심 시작"><TimePicker value={clock(hours.lunch.from)} onChange={(value) => onChange({ lunch: { ...hours.lunch, from: minuteOf(value) } })} className="h-11 bg-card" /></TextField>
        <TextField label="점심 끝"><TimePicker value={clock(hours.lunch.to)} onChange={(value) => onChange({ lunch: { ...hours.lunch, to: minuteOf(value) } })} className="h-11 bg-card" /></TextField>
      </div>
      <div>
        <p className="mb-1 text-label font-semibold">바버숍이 쉬는 날</p>
        <p className="mb-4 text-body-sm text-muted-foreground">해마다 쉬는 날은 12-25, 그해만 쉬는 날은 2027-02-08처럼 적어 주세요.</p>
        <RowsEditor rows={hours.closures} noun="쉬는 날" blank={() => ({ day: '', name: '' })} onChange={(closures) => onChange({ closures })}>
          {(row, change) => (
            <>
              <TextInput label="날짜" value={row.day} placeholder="12-25" onChange={(day) => change({ day: day.trim() })} />
              <TextInput label="까닭" value={row.name} onChange={(name) => change({ name })} />
            </>
          )}
        </RowsEditor>
      </div>
    </AdminSection>
  )
}

type BookingProps = { booking: Shop['booking']; cancelNote: string; onChange(change: Partial<Shop['booking']>): void; onNote(note: string): void }

export function BookingSection({ booking, cancelNote, onChange, onNote }: BookingProps) {
  return (
    <AdminSection title="예약 받기">
      <div className="grid gap-4 sm:grid-cols-2">
        <PickChips label="빗살 하나의 길이" options={STEPS.map((step) => `${step}분`)} value={`${booking.step}분`} onChange={(label) => onChange({ step: Number.parseInt(label, 10) })} />
        <NumberInput label="다시 오기를 권하는 주기" unit="주" value={booking.weeks} helperText="옆머리 길이를 고르면 그 길이의 주기를 따라요." onChange={(weeks) => onChange({ weeks })} />
        <NumberInput label="적어도 몇 분 뒤부터" unit="분" value={booking.lead} helperText="60이면 지금부터 한 시간 뒤부터 받아요." onChange={(lead) => onChange({ lead })} />
        <NumberInput label="몇 달 뒤까지" unit="달" value={booking.months} onChange={(months) => onChange({ months })} />
      </div>
      <TextInput label="취소와 지각 기준" multiline value={cancelNote} onChange={onNote} />
    </AdminSection>
  )
}

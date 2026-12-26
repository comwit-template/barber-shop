'use client'

import { formatPhone } from '@/lib/booking'
import { Checkbox } from '@/lib/components/ui/checkbox'
import { Chip } from '@/lib/components/ui/chip'
import { Input } from '@/lib/components/ui/input'
import { Label } from '@/lib/components/ui/label'
import { TextField } from '@/lib/components/ui/text-field'
import { Textarea } from '@/lib/components/ui/textarea'
import { sampleSite } from '@/lib/site-mode'
import { questionsFor, type Question } from '@/lib/shop'
import { cn } from '@/lib/utils'
import { container, stepTitle, type Draft } from '@/services/app/_components'
import { ShaveCheck } from './shave-check'
import { Summary } from './summary'

export type Person = { name: string; phone: string; memo: string; answers: Record<string, string>; agreed: boolean; agreedHealth: boolean }
export type PersonErrors = { name?: string; phone?: string; answers?: string; agreed?: string }
export const emptyPerson: Person = { name: '', phone: '', memo: '', answers: {}, agreed: false, agreedHealth: false }

type Props = { draft: Draft; person: Person; questions: Question[]; errors: PersonErrors; busy: boolean; onChange(change: Partial<Person>): void; onSubmit(): void }

export function PersonStep({ draft, person, questions, errors, busy, onChange, onSubmit }: Props) {
  const asked = questionsFor(questions, draft.work.service)
  const answer = (id: string, value: string) => onChange({ answers: { ...person.answers, [id]: value } })
  const [shave, plain] = [asked.filter((question) => question.shave), asked.filter((question) => !question.shave)]
  return (
    <form
      noValidate
      className={cn(container, 'grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(22rem,30rem)] lg:gap-20')}
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit()
      }}
    >
      <div>
        <h2 className={stepTitle}>예약자 정보</h2>
        {sampleSite ? <p className="mt-3 text-label text-soft-foreground">예약 체험용입니다. 입력 내용은 이 브라우저에만 남습니다. 실제 개인정보나 건강 정보는 입력하지 마세요.</p> : null}
        <div className="mt-7 max-w-2xl space-y-8 md:mt-10">
          <div className="grid gap-5 sm:grid-cols-2">
            <div id="person-name">
              <TextField label="이름" required error={errors.name}>
                <Input value={person.name} maxLength={20} autoComplete="name" onChange={(event) => onChange({ name: event.target.value })} className="h-14 border-foreground/40 bg-card text-body" />
              </TextField>
            </div>
            <div id="person-phone">
              <TextField label="전화번호" required error={errors.phone}>
                <Input type="tel" inputMode="tel" autoComplete="tel" placeholder="010-0000-0000" value={person.phone} onChange={(event) => onChange({ phone: formatPhone(event.target.value) })} className="h-14 border-foreground/40 bg-card text-body tabular-nums" />
              </TextField>
            </div>
          </div>
          {plain.map((question) => <Ask key={question.id} question={question} value={person.answers[question.id] ?? ''} onChange={(value) => answer(question.id, value)} />)}
          <div id="person-answers">
            {shave.length ? <ShaveCheck questions={shave} person={person} onChange={onChange} onAnswer={answer} /> : null}
            {errors.answers ? <p role="alert" className="mt-3 text-label text-destructive">{errors.answers}</p> : null}
          </div>
          <TextField label="요청 사항 (선택)">
            <Textarea value={person.memo} maxLength={300} onChange={(event) => onChange({ memo: event.target.value })} className="min-h-24 border-foreground/40 bg-card text-body" />
          </TextField>
          <div id="person-agreed" className="border-t border-foreground/20 pt-6">
            <Agree on={person.agreed} error={errors.agreed} onChange={(agreed) => onChange({ agreed })} title="개인정보 수집·이용 동의 (필수)" text="이름과 전화번호는 예약 확인과 안내에 사용하며, 방문 후 1년이 지나면 삭제합니다. 동의하지 않으면 신청할 수 없습니다." />
          </div>
        </div>
      </div>
      <Summary draft={draft} busy={busy} />
    </form>
  )
}

export function Ask({ question, value, onChange }: { question: Question; value: string; onChange(value: string): void }) {
  const { label, kind, options, required } = question
  if (kind === 'text')
    return (
      <TextField label={label} required={required}>
        <Input value={value} maxLength={200} onChange={(event) => onChange(event.target.value)} className="h-14 border-foreground/40 bg-card text-body" />
      </TextField>
    )
  return (
    <div role="radiogroup" aria-label={label}>
      <p className="text-label font-semibold">{label}{required ? <span aria-hidden="true" className="text-destructive"> *</span> : null}</p>
      <div className="mt-2.5 flex flex-wrap gap-2">
        {options.map((option) => {
          const on = value === option
          return (
            <Chip key={option} variant={on ? 'solid' : 'outline'} role="radio" aria-checked={on} onClick={() => onChange(on && !required ? '' : option)} data-on={on} className="h-12 border-foreground/40 bg-card px-5 text-body data-[on=true]:bg-foreground">
              {option}
            </Chip>
          )
        })}
      </div>
    </div>
  )
}

export function Agree({ on, title, text, error, onChange }: { on: boolean; title: string; text: string; error?: string; onChange(on: boolean): void }) {
  return (
    <div>
      <Label className="flex min-h-11 items-center gap-3 text-body font-medium">
        <Checkbox checked={on} onCheckedChange={(next) => onChange(next === true)} className="size-5 rounded-[3px] border-foreground" />
        {title}
      </Label>
      <p className="pl-8 text-label text-pretty text-soft-foreground">{text}</p>
      {error ? <p role="alert" className="mt-1.5 pl-8 text-label text-destructive">{error}</p> : null}
    </div>
  )
}

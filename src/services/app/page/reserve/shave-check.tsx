'use client'

import { useState } from 'react'
import { Button } from '@/lib/components/ui/button'
import type { Question } from '@/lib/shop'
import { Agree, Ask, type Person } from './person-step'

/** 면도 전에 상처, 피부, 약을 묻는다. 건너뛸 수 있고, 하나라도 답하면 건강 정보에 따로 동의를 받는다. */
export function ShaveCheck({ questions, person, onChange, onAnswer }: { questions: Question[]; person: Person; onChange(change: Partial<Person>): void; onAnswer(id: string, value: string): void }) {
  const [skipped, setSkipped] = useState(false)
  const answered = questions.some(({ id }) => person.answers[id]?.trim())
  function skip() {
    const ids = new Set(questions.map(({ id }) => id))
    onChange({ agreedHealth: false, answers: Object.fromEntries(Object.entries(person.answers).filter(([id]) => !ids.has(id))) })
    setSkipped(true)
  }
  return (
    <section aria-label="면도 전에" className="border-t-2 border-foreground pt-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-title-lg">면도 전 확인 (선택)</h3>
          <p className="mt-1 text-label text-soft-foreground">{skipped ? '방문하시면 면도 전에 확인합니다.' : '매장에서 말씀하셔도 됩니다.'}</p>
        </div>
        <Button type="button" variant="outline" className="h-11 shrink-0 border-foreground bg-transparent px-4 text-label font-medium" onClick={skipped ? () => setSkipped(false) : skip}>{skipped ? '지금 답하기' : '건너뛰기'}</Button>
      </div>
      {skipped ? null : (
        <div className="mt-6 space-y-6">
          {questions.map((question) => <Ask key={question.id} question={question} value={person.answers[question.id] ?? ''} onChange={(value) => onAnswer(question.id, value)} />)}
          {answered ? <Agree on={person.agreedHealth} onChange={(agreedHealth) => onChange({ agreedHealth })} title="건강 정보 수집·이용 동의" text="상처, 피부 질환, 복용약에 관한 답변은 면도 부위를 정할 때만 사용하며 예약자 정보와 함께 삭제합니다." /> : null}
        </div>
      )}
    </section>
  )
}

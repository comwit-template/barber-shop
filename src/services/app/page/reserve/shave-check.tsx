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
          <h3 className="text-title-lg">면도 전에 여쭤볼게요</h3>
          <p className="mt-1 text-label text-soft-foreground">{skipped ? '면도하기 전에 자리에서 다시 여쭤볼게요.' : '건너뛰고 가서 말씀해 주셔도 돼요.'}</p>
        </div>
        <Button type="button" variant="outline" className="h-11 shrink-0 border-foreground bg-transparent px-4 text-label font-medium" onClick={skipped ? () => setSkipped(false) : skip}>{skipped ? '지금 답하기' : '건너뛰기'}</Button>
      </div>
      {skipped ? null : (
        <div className="mt-6 space-y-6">
          {questions.map((question) => <Ask key={question.id} question={question} value={person.answers[question.id] ?? ''} onChange={(value) => onAnswer(question.id, value)} />)}
          {answered ? <Agree on={person.agreedHealth} onChange={(agreedHealth) => onChange({ agreedHealth })} title="건강 정보를 면도할 때 쓰는 데 동의해요" text="상처, 피부, 약에 답한 내용만 따로 동의를 받아요. 면도할 곳을 정하는 데만 쓰고 예약자 정보와 함께 지워요." /> : null}
        </div>
      )}
    </section>
  )
}

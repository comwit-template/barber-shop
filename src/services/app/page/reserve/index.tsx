'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { phoneSchema, readAnswers, type ShopView } from '@/lib/shop'
import { CombBoard, useDraft, useVisits } from '@/services/app/_components'
import { useBooking } from '@/services/app/state/booking'
import { useShop } from '@/services/app/state/shop'
import { emptyPerson, PersonStep, type Person, type PersonErrors } from './person-step'
import { SideStep } from './side-step'
import { Steps } from './steps'

export default function Reserve() {
  const shop = useShop((state) => ({ view: state.view.suspend() }))
  return shop.view.data ? <ReserveSteps view={shop.view.data as ShopView} /> : null
}

/** 시각 → 옆머리 → 예약자. 면도만 하면 옆머리를 건너뛴다. 고른 것은 주소에, 예약자 정보는 이 화면에만 둔다. */
function ReserveSteps({ view }: { view: ShopView }) {
  const booking = useBooking((state) => ({ busy: state.busy, actions: state.actions }))
  const router = useRouter()
  const { calendar, failed } = useVisits()
  const draft = useDraft(view, calendar)
  const [person, setPerson] = useState<Person>(emptyPerson)
  const [errors, setErrors] = useState<PersonErrors>({})
  const { work, barber, day, start, second } = draft

  function check(): boolean {
    const read = readAnswers(view.questions, work.service, person.answers, person.agreedHealth)
    const found: PersonErrors = {
      name: person.name.trim() ? undefined : '이름을 적어 주세요.',
      phone: phoneSchema.safeParse(person.phone).success ? undefined : '전화번호를 확인해 주세요.',
      answers: 'error' in read ? read.error : undefined,
      agreed: person.agreed ? undefined : '신청하려면 개인정보 수집 및 이용에 동의해 주세요.',
    }
    setErrors(found)
    const first = (['name', 'phone', 'answers', 'agreed'] as const).find((key) => found[key])
    if (first) document.getElementById(`person-${first}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    return !first
  }

  async function submit() {
    if (!barber || !day || start === null || !check()) return
    const sent = await booking.actions.request(
      { ...person, agreed: true, barberId: barber.id, serviceId: work.service.id, mm: work.side?.mm ?? null, styleId: work.style?.id ?? null, day, start, minutes: work.minutes, price: work.price },
      second,
    )
    if (sent) router.push('/booking')
  }

  return (
    <div className="[--tab-bar:0px] pt-3 pb-16 md:pt-6 md:pb-28">
      <h1 className="sr-only">예약하기</h1>
      <Steps draft={draft} />
      <div className="mt-6 md:mt-12">
        {draft.step === 'time' ? <CombBoard draft={draft} failed={failed} /> : null}
        {draft.step === 'side' ? <SideStep draft={draft} /> : null}
        {draft.step === 'person' ? (
          <PersonStep
            draft={draft}
            person={person}
            questions={view.questions}
            errors={errors}
            busy={booking.busy}
            onSubmit={submit}
            onChange={(change) => {
              setErrors({})
              setPerson((now) => ({ ...now, ...change }))
            }}
          />
        ) : null}
      </div>
    </div>
  )
}

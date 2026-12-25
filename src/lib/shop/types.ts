import type { z } from 'zod'
import type { Day, DaySheet, Minute, Now } from '@/lib/booking'
import type * as schema from './schema'

export type Shop = z.infer<typeof schema.shopSchema>
export type Service = z.infer<typeof schema.serviceSchema>
export type Side = z.infer<typeof schema.sideSchema>
export type Style = z.infer<typeof schema.styleSchema>
export type BarberInput = z.infer<typeof schema.barberSchema>
export type QuestionInput = z.infer<typeof schema.questionSchema>
export type BookingInput = z.infer<typeof schema.bookingSchema>
export type BookingStatus = z.infer<typeof schema.bookingStatus>

/** 손님 화면의 바버 */
export type Barber = Omit<BarberInput, 'active'> & { id: string; slug: string }
export type Question = QuestionInput & { id: string }
/** 손님 화면이 쓰는 내용 전부. 바버 수가 적어 한 번에 읽는다. */
export type ShopView = { shop: Shop; barbers: Barber[]; questions: Question[] }

/** 예약을 받는 날까지 바버마다의 하루. 누가 예약했는지는 담지 않는다. */
export type VisitCalendar = { now: Now; barbers: Record<string, DaySheet[]> }

/** 예약에 남기는 내역. 이름, 시간, 값은 나중에 바뀌어도 예약한 때의 것을 보여 준다. */
export type VisitLine = {
  serviceId: string
  service: string
  cut: boolean
  /** 옆머리 길이. 자르지 않거나 가서 정하면 null */
  mm: number | null
  /** 사진으로 고른 머리 이름과 주소. 고르지 않았으면 빈 글자 */
  style: string
  styleId: string
  /** 다시 오기를 권하는 주기 */
  weeks: number
  minutes: number
  price: number
}
export type Booking = VisitLine & {
  id: string
  code: string
  barberId: string
  barberName: string
  day: Day
  start: Minute
  name: string
  phone: string
  memo: string
  answers: { label: string; value: string }[]
  status: BookingStatus
  createdLabel: string
}

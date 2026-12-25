import type { Query } from '@comwit/state'
import type { Day, Minute } from '@/lib/booking'
import type { Booking, BookingInput, VisitCalendar } from '@/lib/shop'

export type BookingState = {
  /** 오늘이 언제인지에 달려 있어 서버 HTML 에 담지 않고 브라우저에서 읽는다(.load()). */
  calendar: Query<VisitCalendar | null>
  /** 방금 신청했거나 찾은 예약 */
  shown: Booking | null
  /** 그 예약과 함께 잡은 다음 자리 */
  second: Booking | null
  /** 견본에서 이 브라우저로 신청한 예약 */
  recent: Query<Booking[]>
  busy: boolean
}

export type BookingActions = {
  /**
   * 신청에 성공하면 true. 실패하면 까닭을 알리고 달력을 새로 읽는다.
   * next 는 함께 잡을 다음 자리다. 그 자리만 놓치면 이번 예약은 그대로 두고 알린다.
   */
  request(input: BookingInput, next: { day: Day; start: Minute } | null): Promise<boolean>
  /** 예약한 뒤 같은 바버, 같은 일로 다음 자리를 하나 더 잡는다. */
  again(booking: Booking, next: { day: Day; start: Minute }): Promise<void>
  /** 찾지 못하면 false */
  find(code: string, phone: string): Promise<boolean>
  show(booking: Booking | null): void
  cancel(booking: Booking): Promise<void>
}

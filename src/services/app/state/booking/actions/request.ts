import { action } from '@comwit/state'
import type { Day, Minute } from '@/lib/booking'
import { toast } from '@/lib/components/ui/toast'
import { popup } from '@/lib/popup'
import type { Booking, BookingInput } from '@/lib/shop'
import { bookingApi } from '../../source'
import { booking } from '../model'
import type { BookingActions } from '../types'

const reason = (error: unknown) => (error instanceof Error ? error.message : '문제가 생겼어요. 다시 시도해 주세요.')

export const requestActions = action<BookingActions>(({ state }) => {
  class RequestActions {
    private model = state(booking)

    async request(input: BookingInput, next: { day: Day; start: Minute } | null) {
      const done = await this.run(async () => {
        this.model.shown = await bookingApi.create(input)
        this.model.second = null
        if (next) await this.follow({ ...input, ...next })
        return true
      })
      // 막 신청한 시각이 빗에서 바로 빠지게 하고, 거절됐다면 그 사이 바뀐 모습을 보여 준다.
      await this.reload()
      return done ?? false
    }

    async again(item: Booking, next: { day: Day; start: Minute }) {
      const { barberId, serviceId, mm, styleId, name, phone, minutes, price } = item
      await this.run(() => this.follow({ barberId, serviceId, mm, styleId: styleId || null, name, phone, minutes, price, memo: '', answers: {}, agreed: true, agreedHealth: false, ...next }))
      await this.reload()
    }

    async find(code: string, phone: string) {
      const found = await this.run(() => bookingApi.find(code, phone))
      if (found) this.show(found)
      return Boolean(found)
    }

    show(next: Booking | null) {
      this.model.shown = next
      this.model.second = null
    }

    async cancel(item: Booking) {
      const ok = await popup.confirm({
        title: '예약 신청을 취소할까요?',
        description: `예약번호 ${item.code} 한 건만 취소합니다.`,
        confirmText: '신청 취소',
        cancelText: '그대로 두기',
        destructive: true,
      })
      if (!ok) return
      await this.run(async () => {
        const cancelled = await bookingApi.cancel(item.code, item.phone)
        if (this.model.second?.code === item.code) {
          this.model.second = null
          toast.success(this.model.shown?.status === 'requested' ? '재방문 신청만 취소했습니다. 이번 방문 신청은 그대로입니다.' : '재방문 신청을 취소했습니다.')
        } else this.model.shown = cancelled
      })
      await this.reload()
    }

    /** 다음 자리를 잡는다. 놓쳐도 이번 예약은 남는다. */
    private async follow(input: BookingInput) {
      try {
        this.model.second = await bookingApi.create(input)
      } catch (error) {
        toast.error(`재방문 신청에 실패했습니다. 이번 방문 내역은 그대로입니다. ${reason(error)}`)
      }
    }

    private async reload() {
      await Promise.all([this.model.calendar.refetch(), this.model.recent.refetch()])
    }

    private async run<T>(work: () => Promise<T>): Promise<T | null> {
      if (this.model.busy) return null
      this.model.busy = true
      try {
        return await work()
      } catch (error) {
        toast.error(reason(error))
        return null
      } finally {
        this.model.busy = false
      }
    }
  }
  return new RequestActions()
})

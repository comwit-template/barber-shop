import type { Barber, Service, Shop, Side, Style, VisitLine } from './types'

/** 한 번에 받을 일. 하는 일 하나와 옆머리 길이, 사진으로 고른 머리를 묶는다. */
export type Work = { service: Service; side: Side | null; style: Style | null; minutes: number; price: number; weeks: number }

/**
 * 고른 것을 일 하나로 묶는다. 없는 것이 섞이면 null. 화면과 서버가 함께 쓴다.
 * 자르지 않는 일에는 옆머리와 스타일이 남지 않고, 옆머리를 따로 고르지 않으면 스타일의 길이를 따른다.
 */
export function workOf(shop: Shop, pick: { serviceId: string; mm: number | null; styleId: string | null }): Work | null {
  const service = shop.services.find(({ id }) => id === pick.serviceId)
  if (!service) return null
  const { minutes, price } = service
  if (!service.cut) return { service, side: null, style: null, minutes, price, weeks: shop.booking.weeks }
  const style = pick.styleId === null ? null : shop.styles.find(({ id }) => id === pick.styleId)
  const mm = pick.mm ?? style?.mm ?? null
  const side = mm === null ? null : shop.sides.find((item) => item.mm === mm)
  if (style === undefined || side === undefined) return null
  return { service, side, style, minutes, price, weeks: side?.weeks ?? shop.booking.weeks }
}

export const lineOf = ({ service, side, style, minutes, price, weeks }: Work): VisitLine => ({
  serviceId: service.id, service: service.name, cut: service.cut, mm: side?.mm ?? null, style: style?.name ?? '', styleId: style?.id ?? '', weeks, minutes, price,
})
/** 컷, 옆머리 6mm */
export const lineName = ({ service, cut, mm }: Pick<VisitLine, 'service' | 'cut' | 'mm'>): string =>
  cut && mm !== null ? `${service}, 옆머리 ${mm}mm` : service

export const canDo = ({ serviceIds }: Pick<Barber, 'serviceIds'>, service: Service): boolean => serviceIds.includes(service.id)

/** 210 → 3시간 30분 */
export function spanLabel(minutes: number): string {
  const [hours, rest] = [Math.floor(minutes / 60), minutes % 60]
  return [hours && `${hours}시간`, rest && `${rest}분`].filter(Boolean).join(' ')
}
export const won = (price: number): string => `${price.toLocaleString('ko-KR')}원`

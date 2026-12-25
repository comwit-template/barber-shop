import { sampleData } from '@/lib/sample-shop'

/** 예약 규칙 테스트가 쓰는 바버숍. 견본을 우리 바버숍으로 바꿔도 규칙 테스트는 그대로 돈다. */
const at = (hour: number) => hour * 60
const service = (id: string, minutes: number, price: number, cut: boolean, shave: boolean) => ({ id, name: id, line: '', minutes, price, cut, shave })
const { image } = sampleData.shop.sides[0]
const barber = (slug: string, name: string, from: number, to: number, serviceIds: string[]): (typeof sampleData.barbers)[number] => ({
  ...sampleData.barbers[0],
  slug,
  name,
  serviceIds,
  week: Array.from({ length: 7 }, () => ({ open: true, opensAt: at(from), closesAt: at(to) })),
  active: true,
})
/**
 * 날마다 9시부터 18시까지, 점심 13–14시. 가는 종일, 나는 오후만 본다.
 * 면도는 30분(살 하나), 컷은 60분(둘), 함께는 90분(셋)이고 나는 면도만 한다.
 */
export const shopFixture: typeof sampleData = {
  shop: {
    ...sampleData.shop,
    services: [service('면도', 30, 10_000, false, true), service('컷', 60, 50_000, true, false), service('함께', 90, 55_000, true, true)],
    sides: [{ mm: 0, weeks: 2, line: '바짝', image }, { mm: 6, weeks: 3, line: '보통', image }, { mm: 12, weeks: 4, line: '길게', image }],
    styles: [{ ...sampleData.shop.styles[0], id: 'plain', name: '단정', mm: 6 }],
    hours: {
      week: Array.from({ length: 7 }, () => ({ open: true, opensAt: at(9), closesAt: at(18), lunch: true })),
      lunch: { from: at(13), to: at(14) },
      closures: [],
    },
    booking: { step: 30, lead: 60, months: 2, weeks: 3 },
  },
  barbers: [barber('ga', '가바버', 9, 18, ['면도', '컷', '함께']), barber('na', '나바버', 14, 18, ['면도'])],
  questions: [
    { id: 'first', label: '처음이세요?', kind: 'choice', options: ['네', '아니요'], required: true, shave: false },
    { id: 'wound', label: '상처가 있나요?', kind: 'choice', options: ['없어요', '있어요'], required: false, shave: true },
  ],
}

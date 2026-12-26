import type { ImageAsset } from '@/lib/image'
import type { Barber, BarberInput, QuestionInput, Shop } from '@/lib/shop'

/** 견본 사진. 만든 방법은 docs/images.md 에 있다. 자리마다 비율이 정해져 있다. */
const photo = (width: number, height: number) => (name: string): ImageAsset => ({ url: `/shop/${name}.webp`, width, height, thumb: `/shop/${name}-s.webp` })
/** 정사각형. 옆머리와 도구 */
const square = photo(1280, 1280)
/** 세로 4:5. 스타일 */
const card = photo(1024, 1280)
/** 가로 3:2. 공간 */
const wide = photo(1536, 1024)
const at = (hour: number, minute = 0) => hour * 60 + minute

const side = (mm: number, weeks: number, line: string) => ({ mm, weeks, line, image: square(`side-${mm}`) })
const style = (id: string, name: string, mm: number, line: string, care: string) => ({ id, name, mm, line, care, image: card(`style-${id}`) })
const open = { open: true, opensAt: at(11), closesAt: at(20), lunch: false }

export const shop: Shop = {
  name: 'FINE TOOTH',
  koreanName: '파인투스',
  cloth: { image: photo(1920, 1080)('cloth'), mobileImage: photo(1080, 1920)('cloth-m') },
  services: [
    { id: 'cut', name: '컷', line: '컷과 샴푸, 드라이, 목덜미 정리', minutes: 60, price: 38_000, cut: true, shave: false },
    { id: 'shave', name: '면도', line: '온타월 두 번, 새 면도날로 면도', minutes: 30, price: 28_000, cut: false, shave: true },
    { id: 'both', name: '컷과 면도', line: '컷 후 같은 자리에서 면도', minutes: 90, price: 60_000, cut: true, shave: true },
  ],
  priceNote: '머리 길이나 담당 바버에 따른 추가 요금은 없습니다. 샴푸와 드라이, 목덜미 정리 비용도 포함합니다.',
  sides: [
    side(0, 2, '두피가 드러나도록 바짝 깎습니다.'),
    side(3, 3, '두피가 살짝 비칠 정도로 짧게 깎습니다.'),
    side(6, 3, '3mm보다 두피가 덜 비치는 짧은 길이입니다.'),
    side(9, 4, '귀 위에 길이를 조금 남겨 윗머리와 자연스럽게 잇습니다.'),
    side(12, 4, '가위로 다듬은 듯 옆머리의 결을 살립니다.'),
  ],
  styles: [
    style('crop', '크롭 컷', 0, '앞머리를 짧게 내리고 옆은 바짝 올려요.', '감고 수건으로 털면 끝나요. 앞머리만 손끝으로 내려 주세요.'),
    style('side-part', '사이드 파트', 3, '가르마를 또렷하게 타고 한쪽으로 넘겨요.', '젖었을 때 빗으로 가르마를 먼저 타고, 넘기는 쪽 뿌리부터 말려요.'),
    style('ivy', '아이비리그', 6, '앞만 조금 길게 남겨 살짝 세워요.', '앞머리 뿌리를 위로 말리고 왁스는 콩알만큼만 써요.'),
    style('slick', '슬릭 백', 3, '이마를 다 드러내고 뒤로 빗어 넘겨요.', '반쯤 말랐을 때 포마드를 바르고 촘촘한 빗으로 뒤로 빗어요.'),
    style('buzz', '버즈 컷', 6, '전체를 같은 길이로 짧게 깎아요.', '따로 만질 것이 없어요. 3주쯤 지나면 옆부터 자란 티가 나요.'),
    style('curtain', '커튼 헤어', 12, '앞머리를 가운데에서 나눠 눈 옆으로 내려요.', '가르마 반대쪽으로 말렸다가 돌려놓으면 볼륨이 남아요.'),
  ],
  tools: [
    { name: '촘촘한 빗', text: '빗으로 머리카락을 들어 올려 자를 길이를 맞춥니다.', image: square('tool-comb') },
    { name: '긴 가위', text: '윗머리는 가위로만 자릅니다.', image: square('tool-scissors') },
    { name: '면도날', text: '손님마다 새 면도날을 씁니다.', image: square('tool-razor') },
  ],
  space: [
    { name: '출입구', text: '1층 입구에 문턱이 없습니다.', image: wide('space-door') },
    { name: '시술 공간', text: '의자 세 곳 모두 앉은 자리에서 샴푸와 드라이까지 받습니다.', image: wide('space-chair') },
    { name: '대기 공간', text: '일찍 도착하시면 물을 드리고 예약 시간에 맞춰 안내합니다.', image: wide('space-wait') },
  ],
  hours: {
    // 일요일부터 토요일까지. 월요일에 쉰다.
    week: Array.from({ length: 7 }, (_, day) => ({ ...open, open: day !== 1 })),
    lunch: { from: at(14), to: at(15) },
    closures: [{ day: '01-01', name: '새해 첫날' }],
  },
  booking: { step: 30, lead: 30, months: 2, weeks: 3 },
  cancelNote: '변경이나 취소는 예약 시간 3시간 전까지 알려 주세요. 10분 넘게 늦으면 시술을 일부만 받을 수 있습니다.',
  guides: [
    { title: '컷 전 준비', text: '모자 자국이나 왁스가 남아 있어도 괜찮습니다. 평소 머리 모양과 결을 먼저 살핍니다.' },
    { title: '면도 전 준비', text: '당일 아침에 면도하지 않고 오시면 수염의 결을 확인하기 좋습니다. 베인 곳은 피해 면도합니다.' },
    { title: '스타일 상담', text: '원하는 스타일이 있다면 옆모습 사진이 길이를 정하는 데 도움이 됩니다.' },
  ],
  location: {
    address: '○○시 ○○구 박하길 12, 1층',
    mapUrl: '',
    guides: [
      { title: '지하철', text: '○○역 3번 출구에서 도보 5분. 박하길로 들어와 두 번째 건물입니다.' },
      { title: '주차', text: '매장 앞에는 주차할 수 없습니다. 박하길 끝에 공영 주차장이 있습니다.' },
    ],
  },
  contact: { phone: '010-0000-0000', email: '', owner: '홍길동', businessNumber: '000-00-00000', license: '제0000호', permit: '제0000-00000호', instagram: '' },
}

/** 일하는 요일과 시각. 하루를 빼먹으면 쉬는 날이다. 바버숍이 쉬는 날은 위의 hours 에서 저절로 뺀다. */
const week = (days: Record<number, [from: number, to: number]>): BarberInput['week'] =>
  Array.from({ length: 7 }, (_, index) => ({ open: index in days, opensAt: days[index]?.[0] ?? at(11), closesAt: days[index]?.[1] ?? at(20) }))
const [whole, late, early]: [number, number][] = [[at(11), at(20)], [at(13), at(20)], [at(11), at(18)]]

export const barbers: (BarberInput & Pick<Barber, 'slug'>)[] = [
  {
    slug: 'moojin',
    name: '강무진',
    role: '대표 바버',
    line: '크롭 컷 · 버즈 컷 · 면도',
    intro: '크롭 컷과 버즈 컷은 옆머리 결을 보고 짧게 올릴 높이를 정합니다.',
    photo: null,
    serviceIds: ['cut', 'shave', 'both'],
    week: week({ 2: whole, 3: whole, 5: whole, 6: whole, 0: whole }),
    active: true,
  },
  {
    slug: 'taekyung',
    name: '오태경',
    role: '바버',
    line: '사이드 파트 · 슬릭 백 · 면도',
    intro: '사이드 파트와 슬릭 백은 집에서도 원하는 방향으로 넘길 수 있게 드라이 순서를 알려 드립니다.',
    photo: null,
    serviceIds: ['cut', 'shave', 'both'],
    week: week({ 2: late, 4: whole, 5: late, 6: whole, 0: whole }),
    active: true,
  },
  {
    slug: 'eungyeol',
    name: '차은결',
    role: '바버',
    line: '커튼 헤어 · 아이비리그',
    intro: '커튼 헤어와 아이비리그는 가위로 길이를 살립니다. 옆머리는 사진을 보며 함께 정합니다.',
    photo: null,
    serviceIds: ['cut'],
    week: week({ 3: whole, 4: early, 5: whole, 6: whole, 0: early }),
    active: true,
  },
]

export const questions: (QuestionInput & { id: string })[] = [
  { id: 'first', label: '파인투스는 처음이세요?', kind: 'choice', options: ['처음이에요', '다녀간 적 있어요'], required: false, shave: false },
  { id: 'wound', label: '얼굴이나 목에 상처가 있나요?', kind: 'choice', options: ['없어요', '있어요'], required: false, shave: true },
  { id: 'skin', label: '치료 중인 피부 질환이 있나요?', kind: 'choice', options: ['없어요', '있어요'], required: false, shave: true },
  { id: 'medicine', label: '복용 중인 약', kind: 'text', options: [], required: false, shave: true },
]

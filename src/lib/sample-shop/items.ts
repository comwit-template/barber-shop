import type { ImageAsset } from '@/lib/image'
import type { Barber, BarberInput, QuestionInput, Shop } from '@/lib/shop'

/** 견본 사진. 만든 방법은 docs/images.md 에 있다. 자리마다 비율이 정해져 있다. */
const photo = (width: number, height: number) => (name: string): ImageAsset => ({ url: `/shop/${name}.webp`, width, height, thumb: `/shop/${name}-s.webp` })
/** 정사각형. 옆머리와 도구 */
const square = photo(1280, 1280)
/** 세로 4:5. 스타일 */
const card = photo(1024, 1280)
/** 세로 3:4. 바버 */
const portrait = photo(1024, 1365)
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
    { id: 'cut', name: '컷', line: '자르고, 감고, 말려 드려요.', minutes: 60, price: 38_000, cut: true, shave: false },
    { id: 'shave', name: '면도', line: '뜨거운 수건을 두 번 올리고 면도날로 밀어요.', minutes: 30, price: 28_000, cut: false, shave: true },
    { id: 'both', name: '컷과 면도', line: '머리를 자른 자리에서 이어서 면도해요.', minutes: 90, price: 60_000, cut: true, shave: true },
  ],
  priceNote: '적힌 금액이 그대로 내실 금액이에요. 머리 길이나 바버에 따라 달라지지 않고, 감기와 말리기, 목덜미 정리가 들어 있어요.',
  sides: [
    side(0, 2, '살이 비칠 만큼 밀어요. 두 주면 까슬하게 올라와요.'),
    side(3, 3, '짧고 단정해요. 두피가 조금 비쳐요.'),
    side(6, 3, '두피가 비치지 않는 가장 짧은 길이예요.'),
    side(9, 4, '귀 옆이 부드럽게 이어져요.'),
    side(12, 4, '기계 대신 가위로 다듬은 느낌이 나요.'),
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
    { name: '촘촘한 빗', text: '가위가 지나갈 선을 먼저 빗이 정해요.', image: square('tool-comb') },
    { name: '긴 가위', text: '윗머리는 기계를 쓰지 않고 가위로만 잘라요.', image: square('tool-scissors') },
    { name: '면도날', text: '한 분마다 새 날로 갈아 끼워요.', image: square('tool-razor') },
  ],
  space: [
    { name: '들어오는 문', text: '1층이고 턱이 없어요.', image: wide('space-door') },
    { name: '자르는 자리', text: '의자는 세 개예요. 앉은 자리에서 감고 말리는 것까지 끝나요.', image: wide('space-chair') },
    { name: '기다리는 자리', text: '먼저 오시면 물 한 잔 드리고 시각에 맞춰 불러 드려요.', image: wide('space-wait') },
  ],
  hours: {
    // 일요일부터 토요일까지. 월요일에 쉰다.
    week: Array.from({ length: 7 }, (_, day) => ({ ...open, open: day !== 1 })),
    lunch: { from: at(14), to: at(15) },
    closures: [{ day: '01-01', name: '새해 첫날' }],
  },
  booking: { step: 30, lead: 30, months: 2, weeks: 3 },
  cancelNote: '바꾸거나 취소하려면 세 시간 전까지 알려 주세요. 10분 넘게 늦으면 다음 분 시간 때문에 다 못 해 드릴 수 있어요.',
  guides: [
    { title: '머리는 그대로 오세요', text: '모자 자국이나 왁스가 남아 있어도 괜찮아요. 평소 모습을 봐야 자랄 방향이 보여요.' },
    { title: '면도하는 날에는', text: '그날 아침에는 밀지 않고 오시면 결을 보기 좋아요. 베인 곳이 있으면 그 자리는 건너뛰어요.' },
    { title: '원하는 사진이 있으면', text: '휴대폰에 담아 오세요. 앞모습보다 옆모습 사진이 더 도움이 돼요.' },
  ],
  location: {
    address: '○○시 ○○구 박하길 12, 1층',
    mapUrl: '',
    guides: [
      { title: '지하철', text: '○○역 3번 출구에서 걸어서 5분이에요. 박하길로 꺾어 두 번째 집이에요.' },
      { title: '차', text: '가게 앞에는 세울 수 없어요. 길 끝 공영 주차장을 써 주세요.' },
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
    line: '옆을 짧게 올리고 면도까지 해요.',
    intro: '크롭 컷과 버즈 컷을 자주 해요. 옆머리가 자라는 방향을 먼저 보고 어디서부터 짧아질지 정해요.',
    photo: portrait('barber-moojin'),
    serviceIds: ['cut', 'shave', 'both'],
    week: week({ 2: whole, 3: whole, 5: whole, 6: whole, 0: whole }),
    active: true,
  },
  {
    slug: 'taekyung',
    name: '오태경',
    role: '바버',
    line: '가르마를 타고 넘기는 머리를 맡아요.',
    intro: '사이드 파트와 슬릭 백을 해요. 집에서도 5분이면 넘어가게 말리는 순서를 같이 해 봐요.',
    photo: portrait('barber-taekyung'),
    serviceIds: ['cut', 'shave', 'both'],
    week: week({ 2: late, 4: whole, 5: late, 6: whole, 0: whole }),
    active: true,
  },
  {
    slug: 'eungyeol',
    name: '차은결',
    role: '바버',
    line: '가위로 길이를 남기는 머리를 맡아요.',
    intro: '커튼 헤어와 아이비리그를 해요. 바버숍이 처음이면 옆머리 길이부터 사진으로 같이 골라요.',
    photo: portrait('barber-eungyeol'),
    serviceIds: ['cut'],
    week: week({ 3: whole, 4: early, 5: whole, 6: whole, 0: early }),
    active: true,
  },
]

export const questions: (QuestionInput & { id: string })[] = [
  { id: 'first', label: '파인투스는 처음이세요?', kind: 'choice', options: ['처음이에요', '다녀간 적 있어요'], required: false, shave: false },
  { id: 'wound', label: '얼굴이나 목에 상처가 있나요?', kind: 'choice', options: ['없어요', '있어요'], required: false, shave: true },
  { id: 'skin', label: '치료 중인 피부 질환이 있나요?', kind: 'choice', options: ['없어요', '있어요'], required: false, shave: true },
  { id: 'medicine', label: '먹고 있는 약', kind: 'text', options: [], required: false, shave: true },
]

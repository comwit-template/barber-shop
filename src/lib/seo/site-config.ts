/** 검색 결과와 공유 카드에 쓰는 기본값. 화면마다 다른 값은 buildMetadata({ ... }) 로 바꾼다. */
export const siteConfig = {
  name: "파인투스",
  /** 로고 글자. 관리자와 없는 화면에서 쓴다. 사이트의 이름은 바버숍 정보를 따른다. */
  wordmark: "FINE TOOTH",
  title: "파인투스 FINE TOOTH | 바버숍 예약",
  description: "컷과 면도 요금, 소요 시간, 바버별 빈 시간을 확인하고 다음 방문까지 함께 신청할 수 있습니다.",
  /** 1200×630, public/og.png */
  ogImage: "/og.png",
  locale: "ko_KR",
  lang: "ko",
  /** X(트위터) 계정. @ 를 포함해 적는다. */
  twitterHandle: "",
} as const;

export type SiteConfig = typeof siteConfig;

import { Skeleton } from '@/lib/components/ui/skeleton'
import { container } from './styles'

/** 안쪽 화면을 기다리는 동안의 자리. 큰 제목 아래에 사진 세 칸이 붙는다. */
export function PageBones() {
  return (
    <div className="pt-10 pb-24 md:pt-20" aria-hidden="true">
      <div className={container}>
        <Skeleton className="h-10 w-56 bg-foreground/6 md:h-20 md:w-[30rem]" />
        <div className="mt-10 grid grid-cols-2 gap-5 md:mt-16 md:grid-cols-3">
          {[0, 1, 2].map((index) => <Skeleton key={index} className="aspect-[4/5] w-full rounded-none bg-foreground/6 max-md:last:hidden" />)}
        </div>
      </div>
    </div>
  )
}

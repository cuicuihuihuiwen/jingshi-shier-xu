import type { Post } from "@/app/store";
import { SPOTS } from "@/mocks/spots";
import { BACKUP_SPOTS } from "@/mocks/backupSpots";

/** 当月三个主要点位 */
export const spotsOfMonth = (monthId: number) => SPOTS.filter((s) => s.monthId === monthId);

/** 当月的备选点位（同月气质相近，用来补出滑动与第 4 张的露头） */
export const backupsOfMonth = (monthId: number) => BACKUP_SPOTS.filter((s) => s.monthId === monthId);

/** 当月景致主图 */
export const coverOfMonth = (monthId: number) => spotsOfMonth(monthId)[0]?.image ?? SPOTS[0].image;

/** 只保留与当月点位相关的京友分享，若当月无人分享则回落到最新几条 */
export function postsOfMonth(posts: Post[], monthId: number): Post[] {
  const heads = spotsOfMonth(monthId)
    .map((s) => s.name.split("·")[0])
    .filter(Boolean);
  const hit = posts.filter((p) => heads.some((h) => p.location.includes(h)));
  return hit.length ? hit : posts.slice(0, 4);
}
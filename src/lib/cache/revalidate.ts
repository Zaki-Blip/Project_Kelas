import { revalidateTag } from "next/cache";

/**
 * Invalidate one or more public data cache tags from a Server Action.
 *
 * `{ expire: 0 }` makes the next read blocking instead of serving stale data,
 * which keeps admin edits immediately visible.
 */
export function revalidatePublicTags(tags: readonly string[]): void {
  for (const tag of tags) {
    revalidateTag(tag, { expire: 0 });
  }
}

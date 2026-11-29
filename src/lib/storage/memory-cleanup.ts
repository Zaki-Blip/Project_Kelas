import "server-only";

import { prisma } from "@/lib/db";
import { isAllowedMemoryMediaUrl } from "@/lib/security/media";
import { deleteBlobsBestEffort } from "@/lib/storage/blob";

/**
 * Deletes `memories/` blobs only when no ClassMemory row references them.
 * A database failure aborts the cleanup (safer to leave an orphan than to
 * delete a file that is still displayed).
 */
export async function deleteUnreferencedMemoryBlobs(
  urls: Array<string | null | undefined>,
): Promise<void> {
  const candidates = Array.from(
    new Set(
      urls.filter(
        (url): url is string =>
          typeof url === "string" &&
          url.length > 0 &&
          isAllowedMemoryMediaUrl(url),
      ),
    ),
  );

  if (candidates.length === 0) {
    return;
  }

  try {
    const referenced = await prisma.classMemory.findMany({
      where: {
        OR: [
          { mediaUrl: { in: candidates } },
          { posterUrl: { in: candidates } },
        ],
      },
      select: { mediaUrl: true, posterUrl: true },
    });
    const referencedUrls = new Set<string>();

    for (const memory of referenced) {
      referencedUrls.add(memory.mediaUrl);

      if (memory.posterUrl) {
        referencedUrls.add(memory.posterUrl);
      }
    }

    await deleteBlobsBestEffort(
      candidates.filter((url) => !referencedUrls.has(url)),
    );
  } catch (error) {
    console.error("Failed to clean up memory blobs.", error);
  }
}

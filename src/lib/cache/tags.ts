/**
 * Cache tags shared by cached read queries and admin mutations.
 *
 * Public project data is cached with `unstable_cache` so repeated visits do not
 * hit TiDB. Admin actions call `revalidateTag` with these tags to keep the
 * public pages fresh after an edit.
 */
export const PROJECTS_TAG = "projects";
export const TAXONOMIES_TAG = "taxonomies";
export const PROFILES_TAG = "profiles";
export const MEMORIES_TAG = "memories";

export const PUBLIC_DATA_TAGS = [
  PROJECTS_TAG,
  TAXONOMIES_TAG,
  PROFILES_TAG,
  MEMORIES_TAG,
] as const;

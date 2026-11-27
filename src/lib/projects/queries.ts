import "server-only";

import { unstable_cache } from "next/cache";
import { cache } from "react";

import { ProjectStatus, type Prisma } from "@/generated/prisma/client";
import { PROJECTS_TAG, TAXONOMIES_TAG } from "@/lib/cache/tags";
import { prisma } from "@/lib/db";
import { GALLERY_PAGE_SIZE, LANDING_PROJECT_LIMIT } from "@/lib/projects/constants";
import type {
  GalleryFilters,
  ProjectCardData,
  ProjectDetailData,
  ProjectPerson,
} from "@/lib/projects/types";

const personSelect = {
  id: true,
  name: true,
  role: true,
} as const;

const legacyPersonSelect = {
  id: true,
  fullName: true,
} as const;

type StudentPerson = Prisma.StudentProfileGetPayload<{ select: typeof personSelect }>;
type LegacyPerson = Prisma.UserGetPayload<{ select: typeof legacyPersonSelect }>;

function toProjectPerson(
  student: StudentPerson | null,
  user: LegacyPerson | null,
): ProjectPerson {
  if (student) {
    return student;
  }

  return {
    id: user?.id ?? "tanpa-pembuat",
    name: user?.fullName ?? "Tanpa pembuat",
    role: null,
  };
}

const projectCardSelect = {
  id: true,
  slug: true,
  title: true,
  summary: true,
  thumbnailPath: true,
  category: {
    select: {
      name: true,
      slug: true,
    },
  },
  creatorStudent: {
    select: personSelect,
  },
  creator: {
    select: legacyPersonSelect,
  },
  projectTechnologies: {
    take: 2,
    orderBy: {
      technology: {
        name: "asc",
      },
    },
    select: {
      technology: {
        select: {
          name: true,
          slug: true,
        },
      },
    },
  },
  _count: {
    select: {
      projectTechnologies: true,
    },
  },
} satisfies Prisma.ProjectSelect;

type ProjectCardRow = Prisma.ProjectGetPayload<{ select: typeof projectCardSelect }>;

function toProjectCard(row: ProjectCardRow): ProjectCardData {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    summary: row.summary,
    thumbnailPath: row.thumbnailPath,
    category: row.category,
    creator: toProjectPerson(row.creatorStudent, row.creator),
    technologies: row.projectTechnologies.map((item) => item.technology),
    technologyCount: row._count.projectTechnologies,
  };
}

const projectDetailSelect = {
  id: true,
  slug: true,
  title: true,
  summary: true,
  description: true,
  thumbnailPath: true,
  status: true,
  githubUrl: true,
  previewUrl: true,
  publishedAt: true,
  updatedAt: true,
  category: {
    select: {
      name: true,
      slug: true,
    },
  },
  creatorStudent: {
    select: personSelect,
  },
  creator: {
    select: legacyPersonSelect,
  },
  members: {
    orderBy: {
      createdAt: "asc",
    },
    select: {
      student: {
        select: personSelect,
      },
      user: {
        select: legacyPersonSelect,
      },
    },
  },
  images: {
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    select: {
      id: true,
      imagePath: true,
      caption: true,
    },
  },
  projectTechnologies: {
    orderBy: {
      technology: {
        name: "asc",
      },
    },
    select: {
      technology: {
        select: {
          name: true,
          slug: true,
        },
      },
    },
  },
} satisfies Prisma.ProjectSelect;

type ProjectDetailRow = Prisma.ProjectGetPayload<{ select: typeof projectDetailSelect }>;

function toProjectDetail(row: ProjectDetailRow): ProjectDetailData {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    summary: row.summary,
    description: row.description,
    thumbnailPath: row.thumbnailPath,
    status: row.status,
    githubUrl: row.githubUrl,
    previewUrl: row.previewUrl,
    publishedAt: row.publishedAt,
    updatedAt: row.updatedAt,
    category: row.category,
    creator: toProjectPerson(row.creatorStudent, row.creator),
    members: row.members.map((member) => toProjectPerson(member.student, member.user)),
    images: row.images,
    technologies: row.projectTechnologies.map((item) => item.technology),
  };
}

// `unstable_cache` persists values with JSON, so Date fields are stored as ISO
// strings and revived after reading from the cache.
type SerializedProjectDetail = Omit<
  ProjectDetailData,
  "publishedAt" | "updatedAt"
> & {
  publishedAt: string | null;
  updatedAt: string;
};

function serializeProjectDetail(detail: ProjectDetailData): SerializedProjectDetail {
  return {
    ...detail,
    publishedAt: detail.publishedAt ? detail.publishedAt.toISOString() : null,
    updatedAt: detail.updatedAt.toISOString(),
  };
}

function reviveProjectDetail(detail: SerializedProjectDetail): ProjectDetailData {
  return {
    ...detail,
    publishedAt: detail.publishedAt ? new Date(detail.publishedAt) : null,
    updatedAt: new Date(detail.updatedAt),
  };
}

const getProjectDetailCached = unstable_cache(
  async (slug: string): Promise<SerializedProjectDetail | null> => {
    const row = await prisma.project.findUnique({
      where: { slug },
      select: projectDetailSelect,
    });

    if (!row || row.status !== ProjectStatus.PUBLISHED) {
      return null;
    }

    return serializeProjectDetail(toProjectDetail(row));
  },
  ["project-detail"],
  { tags: [PROJECTS_TAG], revalidate: 300 },
);

export const getProjectDetail = cache(
  async (slug: string): Promise<ProjectDetailData | null> => {
    const cached = await getProjectDetailCached(slug);

    return cached ? reviveProjectDetail(cached) : null;
  },
);

const getLandingProjectsCached = unstable_cache(
  async (): Promise<ProjectCardData[]> => {
    const rows = await prisma.project.findMany({
      where: {
        status: ProjectStatus.PUBLISHED,
      },
      orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
      take: LANDING_PROJECT_LIMIT,
      select: projectCardSelect,
    });

    return rows.map(toProjectCard);
  },
  ["landing-projects"],
  { tags: [PROJECTS_TAG], revalidate: 300 },
);

export const getLandingProjects = cache(
  (): Promise<ProjectCardData[]> => getLandingProjectsCached(),
);

async function queryGalleryProjects(
  q: string,
  category: string | undefined,
  tech: string | undefined,
  page: number,
): Promise<{ items: ProjectCardData[]; total: number }> {
  const where: Prisma.ProjectWhereInput = {
    status: ProjectStatus.PUBLISHED,
  };

  if (category) {
    where.category = { slug: category };
  }

  if (tech) {
    where.projectTechnologies = {
      some: {
        technology: {
          slug: tech,
        },
      },
    };
  }

  if (q) {
    where.OR = [
      { title: { contains: q } },
      { creatorStudent: { name: { contains: q } } },
      { creator: { fullName: { contains: q } } },
    ];
  }

  const [total, rows] = await prisma.$transaction([
    prisma.project.count({ where }),
    prisma.project.findMany({
      where,
      orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
      skip: (page - 1) * GALLERY_PAGE_SIZE,
      take: GALLERY_PAGE_SIZE,
      select: projectCardSelect,
    }),
  ]);

  return {
    items: rows.map(toProjectCard),
    total,
  };
}

// Only filter-only listings are persisted. Free-text searches are unbounded, so
// they stay request-scoped and cannot grow the shared data cache.
const getGalleryProjectsCached = unstable_cache(
  (category: string | undefined, tech: string | undefined, page: number) =>
    queryGalleryProjects("", category, tech, page),
  ["gallery-projects"],
  { tags: [PROJECTS_TAG], revalidate: 300 },
);

const getGalleryProjectsForRequest = cache(
  (
    q: string,
    category: string | undefined,
    tech: string | undefined,
    page: number,
  ) =>
    q
      ? queryGalleryProjects(q, category, tech, page)
      : getGalleryProjectsCached(category, tech, page),
);

export function getGalleryProjects(
  filters: GalleryFilters,
): Promise<{ items: ProjectCardData[]; total: number }> {
  return getGalleryProjectsForRequest(
    filters.q,
    filters.category,
    filters.tech,
    filters.page,
  );
}

const getProjectTaxonomiesCached = unstable_cache(
  async () => {
    const [categories, technologies] = await prisma.$transaction([
      prisma.category.findMany({
        orderBy: { name: "asc" },
        select: { name: true, slug: true },
      }),
      prisma.technology.findMany({
        orderBy: { name: "asc" },
        select: { name: true, slug: true },
      }),
    ]);

    return { categories, technologies };
  },
  ["project-taxonomies"],
  { tags: [TAXONOMIES_TAG], revalidate: 3600 },
);

export const getProjectTaxonomies = cache(() => getProjectTaxonomiesCached());

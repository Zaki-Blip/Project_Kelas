import "server-only";

import { unstable_cache } from "next/cache";
import { cache } from "react";

import type { Prisma } from "@/generated/prisma/client";
import { PROFILES_TAG } from "@/lib/cache/tags";
import { prisma } from "@/lib/db";
import type {
  ClassProfileData,
  StudentProfileCardData,
  StudentProfileData,
} from "@/lib/profiles/types";
import { getSocialLinksFromText } from "@/lib/social";

const classProfileSelect = {
  id: true,
  className: true,
  tagline: true,
  description: true,
  photoPath: true,
  updatedAt: true,
} satisfies Prisma.ClassProfileSelect;

const studentProfileSelect = {
  id: true,
  name: true,
  role: true,
  bio: true,
  photoPath: true,
  socialLinks: true,
  sortOrder: true,
  isVisible: true,
  updatedAt: true,
} satisfies Prisma.StudentProfileSelect;

const studentProfileCardSelect = {
  id: true,
  name: true,
  role: true,
  bio: true,
  photoPath: true,
  socialLinks: true,
} satisfies Prisma.StudentProfileSelect;

type SerializedClassProfile = Omit<ClassProfileData, "updatedAt"> & {
  updatedAt: string;
};

const getClassProfileCached = unstable_cache(
  async (): Promise<SerializedClassProfile | null> => {
    const profile = await prisma.classProfile.findUnique({
      where: { id: 1 },
      select: classProfileSelect,
    });

    return profile
      ? { ...profile, updatedAt: profile.updatedAt.toISOString() }
      : null;
  },
  ["class-profile"],
  { tags: [PROFILES_TAG], revalidate: 600 },
);

export const getClassProfile = cache(
  async (): Promise<ClassProfileData | null> => {
    const profile = await getClassProfileCached();

    return profile ? { ...profile, updatedAt: new Date(profile.updatedAt) } : null;
  },
);

const getVisibleStudentProfilesCached = unstable_cache(
  async (): Promise<StudentProfileCardData[]> => {
    const students = await prisma.studentProfile.findMany({
      where: { isVisible: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: studentProfileCardSelect,
    });

    return students.map((student) => ({
      ...student,
      socialLinks: getSocialLinksFromText(student.socialLinks),
    }));
  },
  ["visible-student-profiles"],
  { tags: [PROFILES_TAG], revalidate: 600 },
);

export const getVisibleStudentProfiles = cache(
  (): Promise<StudentProfileCardData[]> => getVisibleStudentProfilesCached(),
);

export const getAdminStudentProfiles = cache(
  async (): Promise<StudentProfileData[]> => {
    return prisma.studentProfile.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: studentProfileSelect,
    });
  },
);

export const getAdminStudentProfile = cache(
  async (id: string): Promise<StudentProfileData | null> => {
    return prisma.studentProfile.findUnique({
      where: { id },
      select: studentProfileSelect,
    });
  },
);

import type { ProjectCardData } from "@/lib/projects/types";
import { getProjectHref } from "@/lib/projects/urls";
import { ProjectCard } from "./ProjectCard";
import styles from "./ProjectGrid.module.css";

type ProjectGridProps = {
  projects: ProjectCardData[];
  priorityFirst?: boolean;
};

export function ProjectGrid({ projects, priorityFirst = false }: ProjectGridProps) {
  return (
    <div className={styles.grid}>
      {projects.map((project, index) => (
        <ProjectCard
          key={project.id}
          project={project}
          href={getProjectHref(project.slug)}
          actionLabel="Lihat Detail"
          priority={priorityFirst && index === 0}
        />
      ))}
    </div>
  );
}

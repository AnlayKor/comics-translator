import { Link } from 'react-router-dom';
import { Badge, Text } from '@mantine/core';
import { IconTrash } from '@tabler/icons-react';
import { ROUTES } from '@/shared/config';
import type { Project } from '../model/types';
import { PROJECT_STATUS_META, countTranslatedChapters } from '../model/types';

interface ProjectCardProps {
  project: Project;
  isEditor: boolean;
  onDelete: () => void;
}

export function ProjectCard({ project, isEditor, onDelete }: ProjectCardProps) {
  const status = PROJECT_STATUS_META[project.status];
  const translated = countTranslatedChapters(project);

  return (
    <article className="project-card">
      <Link to={ROUTES.chapters(project.id)} className="project-card__link">
        {project.cover ? (
          <div className="project-card__cover">
            <img src={project.cover} alt="" />
          </div>
        ) : null}
        <div className="project-card__body">
          <Text className="project-card__title">{project.title}</Text>
          <Text size="sm" c="dimmed">
            {translated} из {project.chapters.length} глав переведено
          </Text>
          <Badge color={status.color} variant="light" mt={10}>
            {status.label}
          </Badge>
        </div>
      </Link>

      {isEditor ? (
        <button type="button" className="icon-button icon-button--danger project-card__delete" onClick={onDelete}>
          <IconTrash size={16} stroke={1.8} />
        </button>
      ) : null}
    </article>
  );
}

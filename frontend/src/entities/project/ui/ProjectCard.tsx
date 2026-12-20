import { Link } from 'react-router-dom';
import { Badge, Text } from '@mantine/core';
import { IconTrash } from '@tabler/icons-react';
import { ROUTES } from '@/shared/config';
import type { Project } from '../model/types';
import { PROJECT_STATUS_META } from '../model/types';
import { countTranslatedChapters } from '../model/stats';

interface ProjectCardProps {
  project: Project;
  canDelete: boolean;
}

export function ProjectCard({ project, canDelete }: ProjectCardProps) {
  const status = PROJECT_STATUS_META[project.status];
  const translated = countTranslatedChapters(project);

  return (
    <article className="project-card">
      <Link to={ROUTES.chapters(project.id)} className="project-card__link">
        <div className="project-card__cover">
          <div className="image-placeholder">
            Изображение не добавлено
          </div>
        </div>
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

      {canDelete ? (
        <button type="button" className="icon-button icon-button--danger project-card__delete">
          <IconTrash size={16} stroke={1.8} />
        </button>
      ) : null}
    </article>
  );
}

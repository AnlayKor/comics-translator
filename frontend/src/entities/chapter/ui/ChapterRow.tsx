import { Link } from 'react-router-dom';
import { Badge, Text } from '@mantine/core';
import { IconTrash } from '@tabler/icons-react';
import { ROUTES } from '@/shared/config';
import type { Chapter } from '../model/types';
import { CHAPTER_STATUS_META, countTranslatedPages } from '../model/types';

interface ChapterRowProps {
  projectId: string;
  chapter: Chapter;
  canDelete: boolean;
  onDelete: () => void;
}

export function ChapterRow({ projectId, chapter, canDelete, onDelete }: ChapterRowProps) {
  const status = CHAPTER_STATUS_META[chapter.status];
  const translated = countTranslatedPages(chapter);

  return (
    <li className="chapter-row">
      <Link
        to={ROUTES.workspace(projectId, chapter.id)}
        className="chapter-row__link"
      >
        <span className="chapter-row__number">
          {String(chapter.number).padStart(2, '0')}
        </span>
        <span className="chapter-row__main">
          <Text className="chapter-row__title">{chapter.title}</Text>
          <Text size="sm" c="dimmed">
            {translated} из {chapter.pages.length} страниц переведено
          </Text>
        </span>
        <Badge color={status.color} variant="light">
          {status.label}
        </Badge>
      </Link>

      {canDelete ? (
        <button type="button" className="icon-button icon-button--danger chapter-row__delete" onClick={onDelete}>
          <IconTrash size={16} stroke={1.8} />
        </button>
      ) : null}
    </li>
  );
}

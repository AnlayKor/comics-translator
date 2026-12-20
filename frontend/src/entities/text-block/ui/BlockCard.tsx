import { Text, Textarea } from '@mantine/core';
import { IconMessageCircle } from '@tabler/icons-react';
import type { TextBlock } from '../model/types';

interface BlockCardProps {
  block: TextBlock;
  index: number;
  isEditor: boolean;
  onOriginalChange: (value: string) => void;
  onTranslationChange: (value: string) => void;
  onCommentChange: (value: string) => void;
}

export function BlockCard({
  block,
  index,
  isEditor,
  onOriginalChange,
  onTranslationChange,
  onCommentChange,
}: BlockCardProps) {
  return (
    <article className="block">
      <div className="block__head">
        <span className="block__index">Блок {index + 1}</span>
      </div>

      <div className="block__sections">
        <section className="block__section block__section--original">
          <Text className="block__label">Оригинал</Text>
          <Textarea
            value={block.original}
            onChange={(event) => onOriginalChange(event.currentTarget.value)}
            placeholder="Введите исходный текст..."
            autosize
            minRows={3}
            maxRows={8}
          />
        </section>

        <section className="block__section">
          <Text className="block__label">Перевод</Text>
          <Textarea
            value={block.translation}
            onChange={(event) => onTranslationChange(event.currentTarget.value)}
            placeholder="Введите перевод..."
            autosize
            minRows={3}
            maxRows={8}
          />
        </section>
      </div>

      {isEditor ? (
        <div className="block__comment block__comment--editable">
          <Text className="block__label">Комментарий редактора</Text>
          <Textarea
            value={block.comment ?? ''}
            onChange={(event) => onCommentChange(event.currentTarget.value)}
            placeholder="Комментарий увидит переводчик"
            autosize
            minRows={2}
            maxRows={5}
          />
        </div>
      ) : block.comment ? (
        <div className="block__comment">
          <IconMessageCircle size={16} stroke={1.8} />
          <div>
            <Text className="block__label">Комментарий редактора</Text>
            <Text size="sm">{block.comment}</Text>
          </div>
        </div>
      ) : null}
    </article>
  );
}

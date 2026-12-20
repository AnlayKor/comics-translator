import { Text } from '@mantine/core';
import type { Term } from '../model/types';

interface TermListProps {
  terms: Term[];
}

export function TermList({ terms }: TermListProps) {
  const sorted = [...terms].sort((left, right) =>
    left.source.localeCompare(right.source, 'en'),
  );

  return (
    <div className="term-list">
      {sorted.map((term, index) => {
        const letter = term.source.charAt(0).toUpperCase();
        const previousLetter =
          index > 0 ? sorted[index - 1].source.charAt(0).toUpperCase() : null;

        return (
          <div key={term.id}>
            {letter !== previousLetter ? (
              <div className="term-list__letter">{letter}</div>
            ) : null}
            <div className="term">
              <Text className="term__source">{term.source}</Text>
              <Text className="term__target">{term.target}</Text>
            </div>
          </div>
        );
      })}
    </div>
  );
}

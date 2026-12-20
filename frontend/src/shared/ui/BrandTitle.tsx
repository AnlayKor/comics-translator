import { Text } from '@mantine/core';

const LETTER_COLORS = [
  'var(--ct-orange)',
  'var(--ct-pink)',
  'var(--ct-green)',
  'var(--ct-blue)',
];

interface BrandTitleProps {
  text: string;
}

export function BrandTitle({ text }: BrandTitleProps) {
  return (
    <Text component="span" className="brand__name">
      {text.split('').map((letter, index) =>
        letter === ' ' ? (
          <span key={index}>&nbsp;</span>
        ) : (
          <span
            key={index}
            style={{ color: LETTER_COLORS[index % LETTER_COLORS.length] }}
          >
            {letter}
          </span>
        ),
      )}
    </Text>
  );
}

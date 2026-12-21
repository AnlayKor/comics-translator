import type { ReactNode } from 'react';
import {
  MantineProvider,
  createTheme,
  type MantineColorsTuple,
} from '@mantine/core';
import { DataProvider } from '@/features/data';

const accentOrange: MantineColorsTuple = [
  '#FFF6EA',
  '#FFEAD1',
  '#FFD5A3',
  '#FFC075',
  '#FFB04A',
  '#FFA020',
  '#E88A0F',
  '#C07008',
  '#995705',
  '#733F02',
];

const accentPink: MantineColorsTuple = [
  '#FFE8ED',
  '#FFD1DB',
  '#FFA3B7',
  '#FF7593',
  '#FF4A71',
  '#FF2050',
  '#E8103E',
  '#C00830',
  '#990524',
  '#730318',
];

const accentGreen: MantineColorsTuple = [
  '#F0FFE6',
  '#DDFFC7',
  '#BBFF8F',
  '#99FF57',
  '#84FF3B',
  '#6EFF20',
  '#55E00A',
  '#41B800',
  '#318F00',
  '#226600',
];

const accentBlue: MantineColorsTuple = [
  '#E6F4FF',
  '#CCE9FF',
  '#99D3FF',
  '#66BDFF',
  '#4AB1FF',
  '#2FA5FF',
  '#128CE8',
  '#0A72C2',
  '#055A99',
  '#024170',
];

const graphite: MantineColorsTuple = [
  '#F3F5F7',
  '#DFE4EA',
  '#B7BEC9',
  '#8A93A0',
  '#5A6270',
  '#3A414C',
  '#262B34',
  '#191D24',
  '#12151A',
  '#0B0D10',
];

const theme = createTheme({
  primaryColor: 'accentOrange',
  primaryShade: { light: 5, dark: 5 },
  defaultRadius: 'md',
  fontFamily:
    'Inter, "Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif',
  headings: {
    fontFamily:
      'Inter, "Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif',
    fontWeight: '700',
  },
  colors: {
    accentOrange,
    accentPink,
    accentGreen,
    accentBlue,
    dark: graphite,
  },
  components: {
    Button: { defaultProps: { radius: 'md' } },
    Badge: { defaultProps: { radius: 'sm' } },
    TextInput: { defaultProps: { radius: 'md' } },
    PasswordInput: { defaultProps: { radius: 'md' } },
    Textarea: { defaultProps: { radius: 'md' } },
  },
});

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <MantineProvider
      theme={theme}
      defaultColorScheme="dark"
      forceColorScheme="dark"
    >
      <DataProvider>{children}</DataProvider>
    </MantineProvider>
  );
}

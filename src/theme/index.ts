export const colors = {
  primary: '#114B5F',
  primaryDark: '#0B3340',
  accent: '#F7C5AC',
  background: '#F5F7F8',
  surface: '#FFFFFF',
  text: '#14262D',
  textMuted: '#5B6F77',
  border: '#DCE4E7',
  danger: '#B3261E',
  dangerSurface: '#FBEAE9',
  success: '#1E7B4F',
  onPrimary: '#FFFFFF',
} as const;

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;

export const radius = { sm: 8, md: 12, lg: 20 } as const;

export const typography = {
  title: { fontSize: 28, fontWeight: '700' },
  subtitle: { fontSize: 18, fontWeight: '600' },
  body: { fontSize: 16, fontWeight: '400' },
  caption: { fontSize: 13, fontWeight: '400' },
} as const;

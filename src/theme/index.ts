// src/theme/index.ts
// Design system do GhostFoldr
// Paleta: cofre noir — escuro profundo com acento azul-elétrico

export const colors = {
  // Fundos
  background: '#0A0A0F',        // preto-cofre
  surface: '#13131A',           // cards e modais
  surfaceElevated: '#1C1C27',   // elementos elevados

  // Acento principal
  accent: '#4F7FFF',            // azul elétrico — "cadeado digital"
  accentDim: '#4F7FFF22',       // versão translúcida
  accentHover: '#6B95FF',

  // Estados
  success: '#34D399',
  danger: '#F87171',
  warning: '#FBBF24',

  // Texto
  textPrimary: '#F0F0F5',
  textSecondary: '#8888A8',
  textMuted: '#44445A',

  // Bordas
  border: '#1E1E2E',
  borderSubtle: '#16161F',
} as const;

export const typography = {
  // Pesos
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',

  // Tamanhos
  xs: 11,
  sm: 13,
  base: 15,
  md: 17,
  lg: 20,
  xl: 24,
  '2xl': 30,
  '3xl': 38,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  '2xl': 48,
  '3xl': 64,
} as const;

export const radius = {
  sm: 6,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

export const shadows = {
  card: {
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 4,
  },
} as const;

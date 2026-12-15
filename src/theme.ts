// Semantic colours. Text colours meet WCAG AA (4.5:1) on white; status colours used for
// progress bars meet the 3:1 contrast needed for non-text UI.
export const colors = {
  text: '#242424',
  muted: '#666666',
  placeholder: '#767676', // 4.5:1
  border: '#b8b8b8',
  borderStrong: '#767676', // outlines of progress tracks, 4.5:1
  divider: '#dedede',
  surface: '#ffffff',
  surfaceMuted: '#f4f4f4',
  track: '#e2e2e2',
  danger: '#c62828', // 5.6:1
  warning: '#a65a00', // 5.0:1
  success: '#1b7a3d', // 5.4:1
  income: '#12862f', // 4.7:1
  selection: '#cfe3ff',
} as const;

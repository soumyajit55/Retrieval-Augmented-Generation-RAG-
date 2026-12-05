import { createSystem, defaultConfig, defineConfig } from '@chakra-ui/react';

const customConfig = defineConfig({
  // Tailwind CSS v4 provides our base reset; disabling Chakra's preflight avoids duplicate/conflicting resets.
  preflight: false,
  theme: {
    tokens: {
      fonts: {
        heading: { value: '"Instrument Sans", sans-serif' },
        body: { value: '"Instrument Sans", sans-serif' },
        mono: { value: '"Red Hat Mono", monospace' },
      },
      colors: {
        editorial: {
          surface: { value: 'var(--sb-surface)' },
          surfaceLow: { value: 'var(--sb-surface-low)' },
          surfaceContainer: { value: 'var(--sb-surface-container)' },
          surfaceHigh: { value: 'var(--sb-surface-high)' },
          onSurface: { value: 'var(--sb-on-surface)' },
          onSurfaceVariant: { value: 'var(--sb-on-surface-variant)' },
          outline: { value: 'var(--sb-outline)' },
          outlineVariant: { value: 'var(--sb-outline-variant)' },
          primary: { value: 'var(--sb-primary)' },
          onPrimary: { value: 'var(--sb-on-primary)' },
          accent: { value: 'var(--sb-accent)' },
          onAccent: { value: 'var(--sb-on-accent)' },
          accentContainer: { value: 'var(--sb-accent-container)' },
          onAccentContainer: { value: 'var(--sb-on-accent-container)' },
        },
      },
    },
  },
});

export const chakraSystem = createSystem(defaultConfig, customConfig);

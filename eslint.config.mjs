import nextVitals from 'eslint-config-next/core-web-vitals';

const config = [
  ...nextVitals,
  {
    ignores: ['.next/**', 'out/**', 'build/**', 'dist/**', 'coverage/**', 'next-env.d.ts', '**/dist/**', '**/node_modules/**'],
  },
  {
    // These rules exist to keep components safe for the React Compiler, which this
    // project does not enable (next.config.js has no reactCompiler). Report them as
    // warnings so they stay visible without failing lint; rules-of-hooks and
    // exhaustive-deps keep their defaults.
    rules: {
      'react-hooks/refs': 'warn',
      'react-hooks/purity': 'warn',
      'react-hooks/set-state-in-effect': 'warn',
      'react-hooks/immutability': 'warn',
    },
  },
];

export default config;

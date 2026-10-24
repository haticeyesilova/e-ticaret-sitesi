import next from "eslint-config-next";

// Next.js 16 + ESLint 9 flat config
const config = [
  ...next,
  {
    ignores: [".next/**", "node_modules/**", "scripts/**"],
  },
];

export default config;

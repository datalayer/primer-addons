/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

import { dirname } from "node:path";
import type { StorybookConfig } from "@storybook/react-vite";

// Resolve from this package so Storybook's hoisted CLI can load local presets.
function packageDirectory(name: string): string {
  return dirname(require.resolve(`${name}/package.json`));
}

const config: StorybookConfig = {
  stories: ["../src/**/*.mdx", "../src/**/*.stories.@(js|jsx|ts|tsx)"],
  addons: [
    packageDirectory("@storybook/addon-essentials"),
    packageDirectory("@storybook/addon-docs"),
    packageDirectory("@storybook/addon-links"),
  ],
  framework: {
    name: packageDirectory("@storybook/react-vite"),
    options: {},
  },
  docs: {},
  viteFinal: async config => {
    // Configure resolve aliases for Node.js built-in modules
    config.resolve = {
      ...config.resolve,
      alias: [
        ...(Array.isArray(config.resolve?.alias) ? config.resolve.alias : []),
        {
          find: 'crypto',
          replacement: 'crypto-browserify',
        },
      ],
    };

    // Configure optimization dependencies
    config.optimizeDeps = {
      ...config.optimizeDeps,
      include: [...(config.optimizeDeps?.include || []), 'crypto-browserify'],
    };

    return config;
  },
};

export default config;

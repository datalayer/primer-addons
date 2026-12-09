/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

import {
  Box,
  DatalayerLogo,
  DatalayerLogo2,
  DatalayerLogoText,
  DatalayerText,
  DatalayerTextAI,
  useThemeStore,
} from '@datalayer/primer-addons';

export function LogoDemo() {
  const { theme, colorMode } = useThemeStore();

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 4 }}>
      <DatalayerLogo variant={theme} colorMode={colorMode} size={64} />
      <DatalayerText />
      <DatalayerLogoText variant={theme} colorMode={colorMode} />
      <DatalayerTextAI variant={theme} colorMode={colorMode} />
      {/* The light-lines logo: with its name, and the mark alone. */}
      <DatalayerLogo2 variant={theme} colorMode={colorMode} size={64} />
      <DatalayerLogo2 variant={theme} colorMode={colorMode} size={64} withText={false} />
    </Box>
  );
}

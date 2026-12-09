/*
 * Copyright (c) 2021-2026 Datalayer, Inc.
 * Distributed under the terms of the Modified BSD License.
 */

import { forwardRef, type SVGProps } from 'react';
import { getLogoColors } from './DatalayerLogo';
import { type ThemeVariant } from '../../theme';

/**
 * The drawing of `base/datalayer-2.svg`: three light lines, widening
 * downwards, cut by one slanted ray, and the name set in Raleway Regular
 * (outlined, so no font is loaded).
 */
const VIEW_HEIGHT = 117;
const VIEW_WIDTH = 524;
/** The mark alone: the lines with the same margin on each side. */
const MARK_VIEW_WIDTH = 129.2;
const LINE_JOIN_WIDTH = 1.54;
const LINES: [top: string, middle: string, bottom: string] = [
  'M37.50 30.05L73.24 30.05L69.76 35.85L37.50 35.85ZM82.24 30.05L91.70 30.05L91.70 35.85L78.76 35.85Z',
  'M29.50 55.05L58.24 55.05L54.76 60.85L29.50 60.85ZM67.24 55.05L99.70 55.05L99.70 60.85L63.76 60.85Z',
  'M21.50 80.05L43.24 80.05L39.76 85.86L21.50 85.86ZM52.24 80.05L107.70 80.05L107.70 85.86L48.76 85.86Z',
];
const NAME =
  'M141.8 87.37V28.54H161.77Q171.13 28.54 177.39 32.48Q183.64 36.41 186.79 43.08Q189.94 49.75 189.94 57.87Q189.94 66.82 186.5 73.45Q183.06 80.08 176.73 83.72Q170.39 87.37 161.77 87.37ZM184.14 57.87Q184.14 50.83 181.53 45.36Q178.92 39.89 173.95 36.78Q168.98 33.68 161.77 33.68H147.6V82.23H161.77Q169.06 82.23 174.03 79Q179 75.77 181.57 70.26Q184.14 64.75 184.14 57.87ZM196.4 74.94Q196.4 70.88 198.72 67.94Q201.04 65 205.15 63.38Q209.25 61.77 214.63 61.77Q217.78 61.77 221.18 62.26Q224.58 62.76 227.23 63.76V60.11Q227.23 54.64 224 51.41Q220.76 48.18 215.05 48.18Q211.57 48.18 208.21 49.46Q204.86 50.75 201.21 53.23L199.06 49.25Q203.28 46.35 207.34 44.9Q211.4 43.45 215.63 43.45Q223.58 43.45 228.22 48.01Q232.86 52.57 232.86 60.61V80.58Q232.86 81.74 233.36 82.27Q233.86 82.81 234.93 82.9V87.37Q234.02 87.45 233.36 87.54Q232.7 87.62 232.37 87.54Q230.29 87.45 229.22 86.21Q228.14 84.97 228.06 83.56L227.97 80.41Q225.07 84.14 220.43 86.17Q215.79 88.2 210.99 88.2Q206.84 88.2 203.49 86.42Q200.13 84.64 198.27 81.61Q196.4 78.59 196.4 74.94ZM225.32 78.26Q226.23 77.1 226.73 76.02Q227.23 74.94 227.23 74.11V67.82Q224.41 66.74 221.39 66.16Q218.36 65.58 215.3 65.58Q209.25 65.58 205.52 67.98Q201.79 70.38 201.79 74.53Q201.79 76.93 203.03 79.04Q204.28 81.16 206.68 82.52Q209.08 83.89 212.31 83.89Q216.37 83.89 219.89 82.32Q223.42 80.74 225.32 78.26ZM265.76 85.3Q265.09 85.55 263.69 86.21Q262.28 86.87 260.29 87.37Q258.3 87.87 255.98 87.87Q253.58 87.87 251.46 86.96Q249.35 86.04 248.11 84.18Q246.87 82.32 246.87 79.58V48.67H240.9V44.2H246.87V29.62H252.5V44.2H262.44V48.67H252.5V78.01Q252.67 80.33 254.2 81.49Q255.73 82.65 257.72 82.65Q260.04 82.65 261.95 81.86Q263.85 81.07 264.27 80.74ZM269.32 74.94Q269.32 70.88 271.64 67.94Q273.96 65 278.06 63.38Q282.16 61.77 287.55 61.77Q290.7 61.77 294.1 62.26Q297.49 62.76 300.14 63.76V60.11Q300.14 54.64 296.91 51.41Q293.68 48.18 287.96 48.18Q284.48 48.18 281.13 49.46Q277.77 50.75 274.13 53.23L271.97 49.25Q276.2 46.35 280.26 44.9Q284.32 43.45 288.54 43.45Q296.5 43.45 301.14 48.01Q305.78 52.57 305.78 60.61V80.58Q305.78 81.74 306.28 82.27Q306.77 82.81 307.85 82.9V87.37Q306.94 87.45 306.28 87.54Q305.61 87.62 305.28 87.54Q303.21 87.45 302.13 86.21Q301.06 84.97 300.97 83.56L300.89 80.41Q297.99 84.14 293.35 86.17Q288.71 88.2 283.9 88.2Q279.76 88.2 276.4 86.42Q273.05 84.64 271.18 81.61Q269.32 78.59 269.32 74.94ZM298.24 78.26Q299.15 77.1 299.65 76.02Q300.14 74.94 300.14 74.11V67.82Q297.33 66.74 294.3 66.16Q291.28 65.58 288.21 65.58Q282.16 65.58 278.43 67.98Q274.71 70.38 274.71 74.53Q274.71 76.93 275.95 79.04Q277.19 81.16 279.59 82.52Q282 83.89 285.23 83.89Q289.29 83.89 292.81 82.32Q296.33 80.74 298.24 78.26ZM318.21 26.88H323.84V77.59Q323.84 80.82 325 81.82Q326.16 82.81 327.82 82.81Q329.31 82.81 330.8 82.48Q332.29 82.15 333.37 81.82L334.36 86.38Q332.79 87.04 330.51 87.45Q328.23 87.87 326.58 87.87Q322.76 87.87 320.49 85.63Q318.21 83.39 318.21 79.5ZM337.02 74.94Q337.02 70.88 339.34 67.94Q341.66 65 345.76 63.38Q349.86 61.77 355.25 61.77Q358.39 61.77 361.79 62.26Q365.19 62.76 367.84 63.76V60.11Q367.84 54.64 364.61 51.41Q361.38 48.18 355.66 48.18Q352.18 48.18 348.82 49.46Q345.47 50.75 341.82 53.23L339.67 49.25Q343.89 46.35 347.95 44.9Q352.01 43.45 356.24 43.45Q364.19 43.45 368.83 48.01Q373.47 52.57 373.47 60.61V80.58Q373.47 81.74 373.97 82.27Q374.47 82.81 375.55 82.9V87.37Q374.63 87.45 373.97 87.54Q373.31 87.62 372.98 87.54Q370.91 87.45 369.83 86.21Q368.75 84.97 368.67 83.56L368.59 80.41Q365.69 84.14 361.05 86.17Q356.41 88.2 351.6 88.2Q347.46 88.2 344.1 86.42Q340.74 84.64 338.88 81.61Q337.02 78.59 337.02 74.94ZM365.93 78.26Q366.85 77.1 367.34 76.02Q367.84 74.94 367.84 74.11V67.82Q365.02 66.74 362 66.16Q358.97 65.58 355.91 65.58Q349.86 65.58 346.13 67.98Q342.4 70.38 342.4 74.53Q342.4 76.93 343.64 79.04Q344.89 81.16 347.29 82.52Q349.69 83.89 352.93 83.89Q356.99 83.89 360.51 82.32Q364.03 80.74 365.93 78.26ZM388.14 100.63Q389.3 100.71 390.38 100.75Q391.45 100.79 391.95 100.63Q392.95 100.46 393.86 99.47Q394.77 98.47 396.01 95.66Q397.25 92.84 399.49 87.37L380.68 44.2H386.65L402.47 81.57L417.06 44.2H422.69L400.32 99.88Q399.74 101.46 398.58 102.82Q397.42 104.19 395.72 104.98Q394.02 105.76 391.54 105.85Q390.79 105.93 390 105.89Q389.22 105.85 388.14 105.68ZM449.21 88.2Q444.57 88.2 440.59 86.42Q436.61 84.64 433.71 81.53Q430.81 78.42 429.2 74.36Q427.58 70.3 427.58 65.66Q427.58 59.61 430.36 54.56Q433.13 49.5 438.02 46.48Q442.91 43.45 449.12 43.45Q455.5 43.45 460.27 46.52Q465.03 49.59 467.77 54.6Q470.5 59.61 470.5 65.58Q470.5 66.24 470.5 66.86Q470.5 67.48 470.42 67.82H433.46Q433.88 72.46 436.07 76.06Q438.27 79.66 441.79 81.78Q445.31 83.89 449.46 83.89Q453.68 83.89 457.45 81.74Q461.22 79.58 462.71 76.1L467.6 77.43Q466.28 80.49 463.54 82.98Q460.81 85.46 457.12 86.83Q453.43 88.2 449.21 88.2ZM433.3 63.76H465.2Q464.87 59.03 462.67 55.47Q460.48 51.91 456.95 49.88Q453.43 47.85 449.21 47.85Q444.98 47.85 441.5 49.88Q438.02 51.91 435.83 55.51Q433.63 59.12 433.3 63.76ZM500.75 49.17Q495.11 49.34 490.84 52.32Q486.58 55.3 484.84 60.52V87.37H479.2V44.2H484.51V54.56Q486.74 50 490.43 47.18Q494.12 44.37 498.26 44.03Q499.09 43.95 499.71 43.95Q500.33 43.95 500.75 44.03Z';

export interface DatalayerLogo2Colors {
  /** The three lines, from the top one to the bottom one. */
  lines: [top: string, middle: string, bottom: string];
  /** The name. */
  text: string;
}

/**
 * The theme's colours for this logo: from the lightest line at the top to
 * the deepest at the bottom in a light mode, lifted by one step in a dark
 * mode so that the bottom line and the name stay readable.
 */
export function getLogo2Colors(
  variant: ThemeVariant = 'datalayer',
  colorMode: 'light' | 'dark' | 'auto' = 'light',
): DatalayerLogo2Colors {
  const themed = getLogoColors(variant, colorMode);
  const [start, end] = themed.primaryGradient;
  return colorMode === 'dark'
    ? { lines: [themed.primary, start, end], text: start }
    : { lines: [start, end, themed.secondary], text: end };
}

export interface DatalayerLogo2Props
  extends Omit<SVGProps<SVGSVGElement>, 'ref'> {
  /** The logo's height in pixels; its width follows. Default `32`. */
  size?: number;
  variant?: ThemeVariant;
  colorMode?: 'light' | 'dark' | 'auto';
  /** Explicit colours for the three lines, top to bottom. */
  lineColors?: [top: string, middle: string, bottom: string];
  /** Explicit colour for the name. */
  textColor?: string;
  /** Draw the name beside the mark. Default `true`; `false` draws the mark alone. */
  withText?: boolean;
}

/**
 * Datalayer's light-lines logo: the three layers as thin lines crossed by a
 * ray, with the name. Themed by default, each colour can be given.
 */
export const DatalayerLogo2 = forwardRef<SVGSVGElement, DatalayerLogo2Props>(
  function DatalayerLogo2(
    {
      size = 32,
      variant = 'datalayer',
      colorMode = 'light',
      lineColors,
      textColor,
      withText = true,
      ...svgProps
    },
    ref,
  ) {
    const themed = getLogo2Colors(variant, colorMode);
    const lines = lineColors ?? themed.lines;
    const viewWidth = withText ? VIEW_WIDTH : MARK_VIEW_WIDTH;
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox={`0 0 ${viewWidth} ${VIEW_HEIGHT}`}
        width={(size * viewWidth) / VIEW_HEIGHT}
        height={size}
        fill="none"
        role="img"
        aria-label="Datalayer"
        ref={ref}
        {...svgProps}
      >
        {LINES.map((d, index) => (
          <path
            key={d}
            d={d}
            fill={lines[index]}
            stroke={lines[index]}
            strokeWidth={LINE_JOIN_WIDTH}
            strokeLinejoin="round"
          />
        ))}
        {withText && <path d={NAME} fill={textColor ?? themed.text} />}
      </svg>
    );
  },
);

export default DatalayerLogo2;

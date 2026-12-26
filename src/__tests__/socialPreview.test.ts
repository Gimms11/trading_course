// @vitest-environment node
// @ts-expect-error The project does not install Node type definitions.
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

const html = readFileSync('index.html', 'utf8');
const meta = (key: string) =>
  html.match(new RegExp(`<meta\\s+(?:property|name)="${key}"\\s+content="([^"]+)"`))?.[1];

it('exposes a large link preview with an absolute image URL', () => {
  const url = meta('og:url');
  expect(url).toMatch(/^https:\/\/.+\/$/);
  expect(meta('og:image')).toBe(`${url}og-image.png`);
  expect(meta('twitter:card')).toBe('summary_large_image');
  for (const key of ['og:title', 'og:description', 'og:image:alt']) expect(meta(key)).toBeTruthy();
});

it('declares the real dimensions of the preview image', () => {
  const png = readFileSync('public/og-image.png');
  expect(png.subarray(1, 4).toString()).toBe('PNG');
  expect(meta('og:image:width')).toBe(String(png.readUInt32BE(16)));
  expect(meta('og:image:height')).toBe(String(png.readUInt32BE(20)));
});

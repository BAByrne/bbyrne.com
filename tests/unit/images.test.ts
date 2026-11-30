// @vitest-environment node
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { images, type SiteImage } from '../../content/images';
import { generateImages } from '../../scripts/images.ts';

const dirs: string[] = [];

async function setup() {
  const root = mkdtempSync(join(tmpdir(), 'images-'));
  dirs.push(root);
  const sourceDir = join(root, 'src');
  const outDir = join(root, 'out');
  mkdirSync(sourceDir);
  await sharp({
    create: {
      width: 400,
      height: 200,
      channels: 3,
      background: { r: 200, g: 40, b: 40 },
    },
  })
    .webp()
    .toFile(join(sourceDir, 'x.webp'));
  return { sourceDir, outDir };
}

const fixtureImage: SiteImage = {
  id: 'x',
  file: 'x.webp',
  width: 400,
  height: 200,
  widths: [100, 200],
  sizes: '100px',
  alt: 'x',
};

afterAll(() => {
  for (const dir of dirs) rmSync(dir, { recursive: true, force: true });
});

test('writes every width in AVIF and WebP', async () => {
  const d = await setup();
  const written = await generateImages([fixtureImage], d);
  expect(written.map((f) => f.split('/').pop()).sort()).toEqual([
    'x-100.avif',
    'x-100.webp',
    'x-200.avif',
    'x-200.webp',
  ]);
  const expected = [
    ['x-100.avif', 100, 50, 'heif'],
    ['x-100.webp', 100, 50, 'webp'],
    ['x-200.avif', 200, 100, 'heif'],
    ['x-200.webp', 200, 100, 'webp'],
  ] as const;
  for (const [name, w, h, format] of expected) {
    const meta = await sharp(join(d.outDir, name)).metadata();
    expect([meta.width, meta.height, meta.format]).toEqual([w, h, format]);
  }
});

test('rejects a width above the source width', async () => {
  const d = await setup();
  await expect(
    generateImages([{ ...fixtureImage, widths: [100, 500] }], d),
  ).rejects.toThrow('images: x asks for 500px but its source is 400px wide');
});

test('rejects a source whose size differs from the config', async () => {
  const d = await setup();
  await expect(
    generateImages([{ ...fixtureImage, height: 300 }], d),
  ).rejects.toThrow('images: x is 400×200, expected 400×300');
});

test('a second run writes nothing', async () => {
  const d = await setup();
  await generateImages([fixtureImage], d);
  expect(await generateImages([fixtureImage], d)).toEqual([]);
});

test.each(Object.values(images))(
  'the source for $id matches its configured size',
  async (image) => {
    const meta = await sharp(join('assets/images', image.file)).metadata();
    expect([meta.width, meta.height]).toEqual([image.width, image.height]);
    expect(image.widths[1]).toBeLessThanOrEqual(image.width);
  },
);

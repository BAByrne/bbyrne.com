import { mkdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { images, imageUrl, type SiteImage } from '../content/images.ts';

type Dirs = { sourceDir: string; outDir: string };

const formats = ['avif', 'webp'] as const;

async function isFresh(output: string, sourceTime: number) {
  try {
    return (await stat(output)).mtimeMs > sourceTime;
  } catch {
    return false;
  }
}

export async function generateImages(
  list: readonly SiteImage[],
  { sourceDir, outDir }: Dirs,
): Promise<string[]> {
  await mkdir(outDir, { recursive: true });
  const written: string[] = [];
  for (const image of list) {
    const source = join(sourceDir, image.file);
    const meta = await sharp(source).metadata();
    const { width = 0, height = 0 } = meta;
    if (width !== image.width || height !== image.height) {
      throw new Error(
        `images: ${image.id} is ${width}×${height}, expected ${image.width}×${image.height}`,
      );
    }
    const sourceTime = (await stat(source)).mtimeMs;
    for (const target of image.widths) {
      if (target > width) {
        throw new Error(
          `images: ${image.id} asks for ${target}px but its source is ${width}px wide`,
        );
      }
      for (const format of formats) {
        const output = join(
          outDir,
          imageUrl(image, target, format).split('/').pop()!,
        );
        if (await isFresh(output, sourceTime)) continue;
        await sharp(source).resize({ width: target })[format]().toFile(output);
        written.push(output);
      }
    }
  }
  return written;
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const written = await generateImages(Object.values(images), {
    sourceDir: 'assets/images',
    outDir: 'public/images',
  });
  console.log(`images: wrote ${written.length} files`);
}

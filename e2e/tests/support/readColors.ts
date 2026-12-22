import type { Page } from '@playwright/test';

type ScreenPoint = { x: number; y: number };

export async function readColors(page: Page, points: ScreenPoint[]): Promise<number[]> {
  const image = (await page.screenshot()).toString('base64');
  return page.evaluate(
    async (input) => {
      const response = await fetch(`data:image/png;base64,${input.image}`);
      const bitmap = await createImageBitmap(await response.blob());
      const context = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d');
      context?.drawImage(bitmap, 0, 0);
      return input.points.map(({ x, y }) => context?.getImageData(x, y, 1, 1).data[1] ?? -1);
    },
    { image, points },
  );
}

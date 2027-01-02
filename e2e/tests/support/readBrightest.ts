import type { Page } from '@playwright/test';

export type Area = { x: number; y: number; width: number; height: number };

const WITHOUT_ROSTER = '[aria-labelledby=roster-title] { visibility: hidden }';

export async function readBrightest(page: Page, areas: Area[]): Promise<number[]> {
  const image = (await page.screenshot({ style: WITHOUT_ROSTER })).toString('base64');
  return page.evaluate(
    async (input) => {
      const response = await fetch(`data:image/png;base64,${input.image}`);
      const bitmap = await createImageBitmap(await response.blob());
      const context = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d');
      context?.drawImage(bitmap, 0, 0);
      return input.areas.map(({ x, y, width, height }) => {
        const pixels = Array.from<number>(context?.getImageData(x, y, width, height).data ?? []);
        return pixels.reduce((highest, value, index) => ((index + 1) % 4 === 0 ? highest : Math.max(highest, value)), 0);
      });
    },
    { image, areas },
  );
}

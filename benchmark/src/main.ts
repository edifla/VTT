import { SQUARE_SIZE } from '@vtt/frontend/canvas';
import type { Camera } from '@vtt/frontend/canvas';
import type { Point } from '@vtt/geometry';
import { summarizeFrames } from './frameSummary.ts';
import { runScene } from './runScene.ts';
import type { BenchmarkResult } from './types/BenchmarkResult.ts';
import type { FrameSample } from './types/FrameSample.ts';

const MS_PER_SECOND = 1000;
const CENTER = 50;
const MAP_CENTER: Point = { x: CENTER, y: CENTER };
const PATH_RADIUS = 6;
const ZOOM = 0.7;

type DrawFrame = Awaited<ReturnType<typeof runScene>>;

function getTokenPosition(time: number): Point {
  const angle = time / MS_PER_SECOND;
  return { x: CENTER + Math.cos(angle) * PATH_RADIUS, y: CENTER + Math.sin(angle) * PATH_RADIUS };
}

function centerCamera({ x, y }: Point): Camera {
  const halfWidth = window.innerWidth / (1 + 1) / ZOOM;
  const halfHeight = window.innerHeight / (1 + 1) / ZOOM;
  return { x: x * SQUARE_SIZE - halfWidth, y: y * SQUARE_SIZE - halfHeight, zoom: ZOOM };
}

function nextFrame(): Promise<number> {
  return new Promise((resolve) => requestAnimationFrame(resolve));
}

async function measure(seconds: number, drawFrame: (time: number) => void): Promise<FrameSample[]> {
  const samples: FrameSample[] = [];
  const start = await nextFrame();
  let previous = start;
  while (previous - start < seconds * MS_PER_SECOND) {
    const workStart = performance.now();
    drawFrame(previous);
    const workMs = performance.now() - workStart;
    const now = await nextFrame();
    samples.push({ intervalMs: now - previous, workMs });
    previous = now;
  }
  return samples;
}

function getGraphicsName(): string {
  const context = document.createElement('canvas').getContext('webgl2');
  const details = context?.getExtension('WEBGL_debug_renderer_info');
  return context && details ? String(context.getParameter(details.UNMASKED_RENDERER_WEBGL)) : 'desconhecida';
}

async function run(drawFrame: DrawFrame, seconds: number): Promise<BenchmarkResult> {
  const fixed = centerCamera(MAP_CENTER);
  await measure(1, (time) => { drawFrame(getTokenPosition(time), fixed); });
  const still = await measure(seconds, (time) => { drawFrame(getTokenPosition(time), fixed); });
  const moving = await measure(seconds, (time) => {
    const position = getTokenPosition(time);
    drawFrame(position, centerCamera(position));
  });
  return { graphics: getGraphicsName(), fixedCamera: summarizeFrames(still), movingCamera: summarizeFrames(moving) };
}

const drawFrame = await runScene();
Object.assign(window, {
  runBenchmark: (seconds: number) => run(drawFrame, seconds),
  showScene: () => { drawFrame(MAP_CENTER, centerCamera(MAP_CENTER)); },
});

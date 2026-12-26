import { isSmooth } from './frameSummary.ts';
import type { BenchmarkResult } from './types/BenchmarkResult.ts';
import type { FrameSummary } from './types/FrameSummary.ts';
import type { MemoryChange } from './types/MemoryChange.ts';
import type { MemoryUse } from './types/MemoryUse.ts';

const TAB_LIMIT_MB = 1024;
const SERVER_LIMIT_MB = 300;
const SOFTWARE_RENDERER = /swiftshader|llvmpipe|software|basic render/i;

function describeGoal(isMet: boolean): string {
  return isMet ? 'OK' : 'ABAIXO DA META';
}

function describeFrames(name: string, summary: FrameSummary): string {
  const speed = `${summary.averageFps.toFixed(1)} quadros/s`;
  const slow = `95% dos quadros em até ${summary.slowFrameMs.toFixed(1)} ms`;
  return `${name}: ${speed}, ${slow}, ${summary.averageWorkMs.toFixed(1)} ms de cálculo: ${describeGoal(isSmooth(summary))}`;
}

function describeMemory(name: string, { startMb, endMb }: MemoryChange, limitMb: number): string {
  const change = `${endMb.toFixed(0)} MB de ${limitMb} MB (no início, ${startMb.toFixed(0)} MB)`;
  return `${name}: ${change}: ${describeGoal(endMb <= limitMb)}`;
}

export function createReport({ graphics, fixedCamera, movingCamera }: BenchmarkResult, memory: MemoryUse): string {
  const lines = [
    `Placa de vídeo: ${graphics}`,
    describeFrames('Token em movimento', fixedCamera),
    describeFrames('Token e câmera em movimento', movingCamera),
    describeMemory('Aba do navegador', memory.tab, TAB_LIMIT_MB),
    `Processo de vídeo do navegador: ${memory.graphics.endMb.toFixed(0)} MB (no início, ${memory.graphics.startMb.toFixed(0)} MB)`,
    describeMemory('Servidor', memory.server, SERVER_LIMIT_MB),
  ];
  if (!SOFTWARE_RENDERER.test(graphics)) return lines.join('\n');
  return [...lines, 'ATENÇÃO: sem aceleração de vídeo. Esta medição não vale para a meta.'].join('\n');
}

import { describe, expect, it } from 'vitest';
import { createReport } from '../../src/report.ts';

const SMOOTH = { frames: 100, averageFps: 60, slowFrameMs: 16.7, averageWorkMs: 3 };
const SLOW = { ...SMOOTH, averageFps: 30, slowFrameMs: 40 };
const MEMORY = {
  tab: { startMb: 690, endMb: 700 }, graphics: { startMb: 190, endMb: 200 }, server: { startMb: 75, endMb: 80 },
};

describe('createReport', () => {
  it('approves each goal that was met', () => {
    const report = createReport({ graphics: 'Intel UHD 620', fixedCamera: SMOOTH, movingCamera: SMOOTH }, MEMORY);

    expect(report.match(/: OK/g)).toHaveLength(4);
    expect(report).not.toContain('ABAIXO DA META');
    expect(report).not.toContain('ATENÇÃO');
  });

  it('points out each goal that was missed', () => {
    const memory = { ...MEMORY, tab: { startMb: 900, endMb: 1025 }, server: { startMb: 80, endMb: 301 } };

    const report = createReport({ graphics: 'Intel UHD 620', fixedCamera: SMOOTH, movingCamera: SLOW }, memory);

    expect(report.match(/: ABAIXO DA META/g)).toHaveLength(3);
    expect(report.match(/: OK/g)).toHaveLength(1);
  });

  it('shows how much the memory grew', () => {
    const report = createReport({ graphics: 'Intel UHD 620', fixedCamera: SMOOTH, movingCamera: SMOOTH }, MEMORY);

    expect(report).toContain('Aba do navegador: 700 MB de 1024 MB (no início, 690 MB)');
    expect(report).toContain('Servidor: 80 MB de 300 MB (no início, 75 MB)');
  });

  it('warns when there is no graphics acceleration', () => {
    const report = createReport({ graphics: 'Google SwiftShader', fixedCamera: SLOW, movingCamera: SLOW }, MEMORY);

    expect(report).toContain('ATENÇÃO');
  });
});

import { describe, expect, it } from 'vitest';
import { createReport } from '../../src/report.ts';

const SMOOTH = { frames: 100, averageFps: 60, slowFrameMs: 16.7, averageWorkMs: 3 };
const SLOW = { ...SMOOTH, averageFps: 30, slowFrameMs: 40 };
const MEMORY = { tabMb: 700, graphicsMb: 200, serverMb: 80 };

describe('createReport', () => {
  it('approves each goal that was met', () => {
    const report = createReport({ graphics: 'Intel UHD 620', fixedCamera: SMOOTH, movingCamera: SMOOTH }, MEMORY);

    expect(report.match(/: OK/g)).toHaveLength(4);
    expect(report).not.toContain('ABAIXO DA META');
    expect(report).not.toContain('ATENÇÃO');
  });

  it('points out each goal that was missed', () => {
    const memory = { tabMb: 1025, graphicsMb: 200, serverMb: 301 };

    const report = createReport({ graphics: 'Intel UHD 620', fixedCamera: SMOOTH, movingCamera: SLOW }, memory);

    expect(report.match(/: ABAIXO DA META/g)).toHaveLength(3);
    expect(report.match(/: OK/g)).toHaveLength(1);
  });

  it('warns when there is no graphics acceleration', () => {
    const report = createReport({ graphics: 'Google SwiftShader', fixedCamera: SLOW, movingCamera: SLOW }, MEMORY);

    expect(report).toContain('ATENÇÃO');
  });
});

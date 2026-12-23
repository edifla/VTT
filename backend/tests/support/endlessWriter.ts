import { writeJsonAtomically } from '../../src/data/jsonFile.ts';

const path = process.argv.at(-1) ?? '';
const filling = 'x'.repeat(2_000_000);

for (let turn = 0; ; turn += 1) {
  await writeJsonAtomically(path, { turn, filling, end: turn });
  if (turn === 0) process.stdout.write('ready');
}

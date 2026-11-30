// @vitest-environment node
import { spawnSync } from 'node:child_process';

const longLine = `Release notes: ${'x'.repeat(120)}`;
const message = (trailer: string) =>
  `chore(deps): bump example from 1.0.0 to 1.0.1\n\n${longLine}\n\n${trailer}`;

const lint = (input: string) =>
  spawnSync('node_modules/.bin/commitlint', [], { input, encoding: 'utf8' });

describe('commitlint config', () => {
  it('accepts a Dependabot message with long body lines', () => {
    const result = lint(
      message('Signed-off-by: dependabot[bot] <support@github.com>'),
    );
    expect(result.status).toBe(0);
  });

  it('still rejects long body lines from people', () => {
    const result = lint(
      message('Signed-off-by: A Person <person@example.com>'),
    );
    expect(result.status).not.toBe(0);
  });
});

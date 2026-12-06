import { readContentDir } from '../src/content/read-dir';
import { validateContent } from '../src/content/validate';

function main(): number {
  let raw;
  try {
    raw = readContentDir('content');
  } catch (error: unknown) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    return 1;
  }
  const { errors, warnings } = validateContent(raw);
  errors.forEach((e) => process.stderr.write(`error   ${e}\n`));
  warnings.forEach((w) => process.stderr.write(`warning ${w}\n`));
  process.stdout.write(`${errors.length} errors, ${warnings.length} warnings\n`);
  return errors.length > 0 ? 1 : 0;
}

process.exit(main());

import { readContentDir } from '../src/content/read-dir';
import { checkAssets } from '../src/content/check-assets';
import { validateContent } from '../src/content/validate';

function main(): number {
  let raw;
  try {
    raw = readContentDir('content');
  } catch (error: unknown) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    return 1;
  }
  const result = validateContent(raw);
  const errors = result.content ? [...result.errors, ...checkAssets(result.content, 'public')] : result.errors;
  const { warnings } = result;
  errors.forEach((e) => process.stderr.write(`error   ${e}\n`));
  warnings.forEach((w) => process.stderr.write(`warning ${w}\n`));
  process.stdout.write(`${errors.length} errors, ${warnings.length} warnings\n`);
  return errors.length > 0 ? 1 : 0;
}

process.exit(main());

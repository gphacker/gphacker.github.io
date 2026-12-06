import { checkResumes } from '../src/content/check-resumes';
import { readContentDir } from '../src/content/read-dir';
import { ProfileSchema } from '../src/content/schema';

async function main(): Promise<number> {
  const profile = ProfileSchema.safeParse(readContentDir('content')['profile.json']);
  if (!profile.success) {
    process.stderr.write('profile.json is invalid: run npm run validate\n');
    return 1;
  }
  const errors = await checkResumes(profile.data, 'public');
  errors.forEach((e) => process.stderr.write(`error   ${e}\n`));
  process.stdout.write(`${profile.data.resumes.length} résumés checked, ${errors.length} errors\n`);
  return errors.length > 0 ? 1 : 0;
}

main().then(
  (code) => process.exit(code),
  (error: unknown) => {
    process.stderr.write(`${error instanceof Error ? error.stack : String(error)}\n`);
    process.exit(1);
  },
);

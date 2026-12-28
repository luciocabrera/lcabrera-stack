import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import { evalsE2eServer } from './evals/evalsDatabase';
import { seedEvalsDatabases } from './evals/seedDatabase';
import { isCi } from './isCi';
import { readOrderSample } from './oracle';

const CHECK_UI_BUILD = ['../scripts/check-ui-build.mjs', '../build'].map(
  (file) => fileURLToPath(new URL(file, import.meta.url)),
);

export default async function globalSetup() {
  if (isCi) {
    execFileSync(process.execPath, CHECK_UI_BUILD, { stdio: 'inherit' });
  }

  const sample = await readOrderSample();

  if (sample.count === 0) {
    throw new Error(
      'enterprise_orders is empty. Seed the showcase database before running the browser suite.',
    );
  }

  await seedEvalsDatabases(evalsE2eServer());
}

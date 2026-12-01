import fs from 'fs';
import path from 'path';
import { Template, defaultBuildLogger } from 'e2b';
import { SANDBOX_TEMPLATE_ALIAS } from '../index';

async function buildTemplate() {
  const sandboxDir = import.meta.dirname;
  const dockerfile = fs.readFileSync(path.join(sandboxDir, 'Dockerfile'), 'utf8');

  const template = Template({ fileContextPath: sandboxDir }).fromDockerfile(dockerfile);

  await Template.build(template, {
    alias: SANDBOX_TEMPLATE_ALIAS,
    onBuildLogs: defaultBuildLogger(), // Prints every Dockerfile step live in your terminal
  });

  console.log('Template published!');
}

// CAUTION: ONLY RUN IT ONCE
buildTemplate();
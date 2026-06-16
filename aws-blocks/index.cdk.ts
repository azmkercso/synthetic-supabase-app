import * as cdk from 'aws-cdk-lib';
import { RemovalPolicies, Mixins } from 'aws-cdk-lib';

import { Hosting, SandboxDisableDeletionProtection } from '@aws-blocks/blocks/cdk';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { getSandboxId } from './scripts/sandbox-id.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

const app = new cdk.App();

cdk.Tags.of(app).add("aws-mcp:deploy:sop", "migrate-static-site-to-blocks");

const sandboxMode = app.node.tryGetContext('sandboxMode') === 'true';
const sandboxId = sandboxMode ? getSandboxId(app.node.tryGetContext('projectRoot') || process.cwd()) : undefined;

const stackName = sandboxMode ? `synthetic-supabase-app-stack-${sandboxId}` : 'synthetic-supabase-app-stack';
const stack = new cdk.Stack(app, stackName);

if (sandboxMode) {
  RemovalPolicies.of(stack).destroy();
  Mixins.of(stack).apply(new SandboxDisableDeletionProtection());
}

new Hosting(stack, 'Hosting', {
  root: join(__dirname, '..'),
  buildCommand: 'npm run build',
  buildOutputDir: 'dist',
  framework: 'static',
  contentSecurityPolicy: "font-src 'self' fonts.gstatic.com; style-src 'self' 'unsafe-inline' fonts.googleapis.com; connect-src 'self'; img-src 'self' data: blob:; script-src 'self' 'unsafe-inline' 'unsafe-eval'"
});
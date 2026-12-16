import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const targetPath = resolve('src/environments/environment.generated.ts');
mkdirSync(dirname(targetPath), { recursive: true });

const supabaseUrl = process.env['NG_APP_SUPABASE_URL'] || process.env['SUPABASE_URL'] || '';
const supabaseAnonKey =
  process.env['NG_APP_SUPABASE_ANON_KEY'] || process.env['SUPABASE_ANON_KEY'] || '';

const content = `// Auto-generated at build time by scripts/generate-env.mjs
export const generatedEnvironment = {
  supabaseUrl: ${JSON.stringify(supabaseUrl)},
  supabaseAnonKey: ${JSON.stringify(supabaseAnonKey)},
};
`;

writeFileSync(targetPath, content, 'utf8');
console.log(
  `[env] Generated ${targetPath} (Supabase configured: ${Boolean(supabaseUrl && supabaseAnonKey)})`
);

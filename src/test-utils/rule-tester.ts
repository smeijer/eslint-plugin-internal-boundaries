/* eslint-disable @typescript-eslint/no-explicit-any */
import path from 'node:path';
import test from 'node:test';
import { createRequire } from 'node:module';

import { RuleTester } from 'eslint';

(RuleTester as any).afterAll = test.after;
(RuleTester as any).it = test.it;
(RuleTester as any).itOnly = test.it.only;
(RuleTester as any).describe = test.describe;

const require = createRequire(import.meta.url);

export const ruleTester = new RuleTester({
	parser: require.resolve('@typescript-eslint/parser'),
	parserOptions: {
		ecmaVersion: '2020',
		sourceType: 'module',
	},
	settings: {
		'import/resolver': {
				'typescript': true,
				'node': true,
			},
	},
});

// Patch eslint-module-utils/resolve to return deterministic paths without touching FS
// dropped trailing '*' for simplicity
const paths ={
	"#testcase/": ["./app/"],
	"~/": ["./"],
};
function computeResolved(spec: string, fromFile: string): string | undefined {
  let s = spec;
	const alias = Object.keys(paths).find(key => s.startsWith(key));
	if (alias) {
		s = s.replace(alias, paths[alias as keyof typeof paths][0]);
	}

  if (s.startsWith('./') || s.startsWith('../')) {
    const base = alias ? process.cwd() : path.dirname(fromFile);
    return path.resolve(base, s);
  }

  if (s.startsWith('/')) return path.resolve(s);
  return undefined;
}

// eslint-disable-next-line @typescript-eslint/no-var-requires
const r = require('eslint-module-utils/resolve');
r.default = ((p: string, context: any) => {
	const from = context?.filename ?? process.cwd();
	return computeResolved(p, from);
}) as unknown as typeof r.default;

export function createImportTest(filename: string, importPath: string) {
	let normalized = filename;
	if (!/\.(ts|tsx)$/i.test(normalized)) normalized = path.join(filename, 'index.ts');
	normalized = path.resolve(normalized);

	return [
		{ code: `import '${importPath}';`, filename: normalized },
		{ code: `import('${importPath}');`, filename: normalized },
		{ code: `require('${importPath}');`, filename: normalized },
	];
}

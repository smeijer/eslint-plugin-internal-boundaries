import { Rule } from 'eslint';

import internalBoundaries from './rules/internal-boundaries.js';

export default {
	rules: {
		'no-outside-imports': internalBoundaries,
	},
} satisfies { rules: Record<string, Rule.RuleModule> };

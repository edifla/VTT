import { AST_NODE_TYPES, ESLintUtils } from '@typescript-eslint/utils';
import type { TSESTree } from '@typescript-eslint/utils';

const MAX_LINES = 30;
const GROUP_CALL = /^(?:describe|test\.describe)\b/;

type FunctionNode =
  | TSESTree.ArrowFunctionExpression
  | TSESTree.FunctionDeclaration
  | TSESTree.FunctionExpression;

function countLines({ loc }: TSESTree.Node): number {
  return loc.end.line - loc.start.line + 1;
}

export const maxTestLines = ESLintUtils.RuleCreator.withoutDocs({
  meta: {
    type: 'suggestion',
    schema: [],
    defaultOptions: [],
    messages: { tooLong: 'This function has {{lines}} lines. The maximum is {{max}}.' },
  },
  create(context) {
    function isGroup({ parent }: FunctionNode): boolean {
      if (parent.type !== AST_NODE_TYPES.CallExpression) return false;
      return GROUP_CALL.test(context.sourceCode.getText(parent.callee));
    }

    function check(node: FunctionNode): void {
      const lines = countLines(node);
      if (lines <= MAX_LINES || isGroup(node)) return;
      context.report({ node, messageId: 'tooLong', data: { lines, max: MAX_LINES } });
    }

    return { ArrowFunctionExpression: check, FunctionDeclaration: check, FunctionExpression: check };
  },
});

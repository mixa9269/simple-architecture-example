// Simple Architecture — import paths by tree branch (see .claude/rules/sa/sa-imports.md):
// inside the own branch a relative path; shared code via '~/'; never a sibling branch;
// a lib module or a feature only through its index; a page only from App/.
import path from 'node:path';
import { branchOf, entryModuleOf, isPage, sharedRootOf, sideRoot, within } from './importPathsBranches.js';

const posix = path.posix;

const relativeSpec = (fromFile, target) => {
  const spec = posix.relative(posix.dirname(fromFile), target);
  return spec.startsWith('../') ? spec : `./${spec}`;
};

const MESSAGES = {
  useRelative: "'{{spec}}' is inside this branch: import it with a relative path.",
  useAlias: "'{{spec}}' is shared code: import it via '~/…'.",
  sibling:
    "'{{spec}}' belongs to a sibling branch: move it up to a shared folder (`components/`, `src/tasks/`, …) and import it via '~/…'.",
  libEntry: "'{{spec}}' is inside the module '{{module}}': import it through the module's index ('~/{{entry}}').",
  routeEntry: "'{{spec}}' is a page: only the routes component in App/ imports it; move shared code to a shared folder.",
};

export const importPathsRule = {
  meta: {
    type: 'problem',
    fixable: 'code',
    docs: { description: 'Relative inside a branch, ~/ to shared code, never sideways' },
    messages: MESSAGES,
    schema: [],
  },
  create(context) {
    const file = path.relative(context.cwd, context.filename).split(path.sep).join('/');
    if (!file.startsWith('src/') && !file.startsWith('server/src/')) return {};
    const branch = branchOf(file);
    // The folder a file (or the code a test covers) lives in: its neighbours are always relative.
    const ownDir = posix.dirname(file).split('/').filter((part) => part !== '__tests__').join('/');

    const check = (source) => {
      const spec = source?.value;
      if (typeof spec !== 'string') return;
      const isAlias = spec.startsWith('~/');
      if (!isAlias && !spec.startsWith('.')) return;

      const target = isAlias
        ? `${sideRoot(file)}/${spec.slice(2)}`
        : posix.normalize(posix.join(posix.dirname(file), spec));
      const shared = sharedRootOf(target);
      const report = (messageId, fixed, extra = {}) =>
        context.report({
          node: source,
          messageId,
          data: { spec, ...extra },
          fix: fixed ? (fixer) => fixer.replaceText(source, `'${fixed}'`) : undefined,
        });

      const entryModule = entryModuleOf(target);
      if (entryModule && !within(file, entryModule)) {
        report('libEntry', undefined, { module: entryModule, entry: entryModule.slice('src/'.length) });
      } else if (shared && isPage(shared) && !within(branch, shared) && !within(file, 'src/App')) {
        report('routeEntry');
      } else if (posix.dirname(target) === ownDir) {
        if (isAlias) report('useRelative', relativeSpec(file, target));
      } else if (shared && !within(branch, shared)) {
        if (!isAlias) report('useAlias', `~/${posix.relative(sideRoot(file), target)}`);
      } else if (within(target, branch)) {
        if (isAlias) report('useRelative', relativeSpec(file, target));
      } else {
        report('sibling');
      }
    };

    return {
      ImportDeclaration: (node) => check(node.source),
      ExportNamedDeclaration: (node) => check(node.source),
      ExportAllDeclaration: (node) => check(node.source),
    };
  },
};

export const importPathsPlugin = { rules: { 'import-paths': importPathsRule } };

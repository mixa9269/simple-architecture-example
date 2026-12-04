// Simple Architecture — import paths by tree branch (see .claude/rules/sa-imports.md):
// inside the own branch a relative path; shared code via '~/'; never a sibling branch;
// a lib module (src/lib/<m>/) only through its index.
import path from 'node:path';

const posix = path.posix;
const SHARED_SRC_DIRS = ['api', 'storage', 'tasks', 'entities', 'lib', 'testUtils'];

const within = (target, root) => target === root || target.startsWith(`${root}/`);

/** The side's code root, which `~/` points to. */
const sideRoot = (file) => (file.startsWith('server/') ? 'server/src' : 'src');

/** The branch a file belongs to; a test in __tests__/ belongs to the folder it covers. */
export function branchOf(file) {
  const dir = posix.dirname(file).split('/').filter((part) => part !== '__tests__');
  const take = (count) => dir.slice(0, Math.min(dir.length, count)).join('/');
  if (dir[0] === 'server') return take(3); // server/src/<layer>
  if (dir[1] !== 'App') return take(2); // src/<dir>
  return dir[2] === 'components' ? take(4) : take(3); // src/App/components/<C>, src/App/<X>
}

/** The shared unit a target belongs to (imported with '~/' from other branches), or null. */
export function sharedRootOf(target) {
  const parts = target.split('/');
  if (parts[0] === 'server') return parts.length > 2 ? parts.slice(0, 3).join('/') : null;
  if (parts[1] === 'App') return parts[2] === 'components' ? parts.slice(0, 4).join('/') : null;
  return SHARED_SRC_DIRS.includes(parts[1]) ? parts.slice(0, 2).join('/') : null;
}

/** The lib module (`src/lib/<m>`) a target lies deep inside, or null: such modules are entered via their index. */
export function libModuleOf(target) {
  const parts = target.split('/');
  if (parts[0] !== 'src' || parts[1] !== 'lib' || parts.length < 4) return null;
  return parts.length === 4 && parts[3] === 'index' ? null : parts.slice(0, 3).join('/');
}

const relativeSpec = (fromFile, target) => {
  const spec = posix.relative(posix.dirname(fromFile), target);
  return spec.startsWith('../') ? spec : `./${spec}`;
};

const MESSAGES = {
  useRelative: "'{{spec}}' is inside this branch: import it with a relative path.",
  useAlias: "'{{spec}}' is shared code: import it via '~/…'.",
  sibling:
    "'{{spec}}' belongs to a sibling branch: move it up to a shared folder (`components/`, `src/tasks/`, …) and import it via '~/…'.",
  libEntry: "'{{spec}}' is inside the lib module '{{module}}': import it through the module's index ('~/{{entry}}').",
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

      const libModule = libModuleOf(target);
      if (libModule && !within(file, libModule)) {
        report('libEntry', undefined, { module: libModule, entry: libModule.slice('src/'.length) });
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

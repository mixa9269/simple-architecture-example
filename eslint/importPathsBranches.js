// Simple Architecture — the branches of the code tree, for the import-paths rule (see .claude/rules/sa/sa-imports.md).
import path from 'node:path';

const posix = path.posix;
// Root layers: each is one branch as a whole.
const SHARED_LAYERS = ['api', 'tasks', 'entities', 'lib', 'testUtils', 'utils'];
// Root folders of units: each child (a page, a component, a feature, a flow) is its own branch.
const UNIT_FOLDERS = ['routes', 'components', 'features', 'flows'];
// Modules entered only through their index.
const ENTRY_FOLDERS = ['lib', 'features'];

export const within = (target, root) => target === root || target.startsWith(`${root}/`);

/** The side's code root, which `~/` points to. */
export const sideRoot = (file) => (file.startsWith('server/') ? 'server/src' : 'src');

/** `src/...` split into its root (`src`, or `src/modules/<M>`: a domain module has the same folders) and the rest. */
const splitRoot = (parts) =>
  parts[1] === 'modules' && parts.length > 2
    ? { root: parts.slice(0, 3).join('/'), rest: parts.slice(3) }
    : { root: parts[0], rest: parts.slice(1) };

/** The branch a file belongs to; a test in __tests__/ belongs to the folder it covers. */
export function branchOf(file) {
  const dir = posix.dirname(file).split('/').filter((part) => part !== '__tests__');
  if (dir[0] === 'server') return dir.slice(0, Math.min(dir.length, 3)).join('/'); // server/src/<layer>
  const { root, rest } = splitRoot(dir);
  const take = (count) => [root, ...rest.slice(0, count)].join('/');
  if (rest[0] === 'App') return rest[1] === 'components' ? take(3) : take(2); // App/components/<C>, App/<X>
  return UNIT_FOLDERS.includes(rest[0]) ? take(2) : take(1); // routes/<R>, …; a root layer
}

/** The shared unit a target belongs to (imported with '~/' from other branches), or null. */
export function sharedRootOf(target) {
  const parts = target.split('/');
  if (parts[0] === 'server') return parts.length > 2 ? parts.slice(0, 3).join('/') : null;
  const { root, rest } = splitRoot(parts);
  const take = (count) => [root, ...rest.slice(0, count)].join('/');
  if (rest[0] === 'App') return rest[1] === 'components' && rest.length > 3 ? take(3) : null;
  if (UNIT_FOLDERS.includes(rest[0])) return rest.length > 1 ? take(2) : null; // a unit, or a feature via its index
  return SHARED_LAYERS.includes(rest[0]) ? take(1) : null;
}

/** The module (`lib/<m>`, `features/<f>`) a target lies deep inside, or null: such modules are entered via their index. */
export function entryModuleOf(target) {
  const parts = target.split('/');
  if (parts[0] !== 'src') return null;
  const { root, rest } = splitRoot(parts);
  if (!ENTRY_FOLDERS.includes(rest[0]) || rest.length < 3) return null;
  return rest.length === 3 && rest[2] === 'index' ? null : [root, rest[0], rest[1]].join('/');
}

/** A page (`routes/<R>`): only the app's routes component (under `App/`) imports it. */
export const isPage = (shared) => posix.basename(posix.dirname(shared)) === 'routes' && !shared.startsWith('server/');

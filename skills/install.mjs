import { copyFileSync, constants, lstatSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative, resolve, parse, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
export const workflows = readdirSync(root, { withFileTypes: true })
  .filter(entry => entry.isDirectory() && entry.name.startsWith('zoetrope-'))
  .map(entry => entry.name).sort();

function directory(dir) {
  let prefix = parse(dir).root;
  for (const part of relative(prefix, dir).split(sep)) {
    prefix = join(prefix, part);
    const stat = lstatSync(prefix, { throwIfNoEntry: false });
    if (!stat) mkdirSync(prefix);
    else if (!stat.isDirectory()) throw Error('Expected a local directory at ' + prefix);
  }
}

export function installSkillsWithReport(targetDir = '.agents/skills', { names = workflows, force = false } = {}) {
  const dest = resolve(targetDir);
  if (!names.length || names.some(name => !workflows.includes(name))) throw Error('Choose from ' + workflows.join(', '));
  const copied = [], skipped = [], unchanged = [];
  function visit(folder) {
    directory(join(dest, folder));
    for (const entry of readdirSync(join(root, folder), { withFileTypes: true })) {
      const file = join(folder, entry.name);
      if (entry.isDirectory()) { visit(file); continue; }
      if (!entry.isFile()) throw Error('Unexpected source entry ' + file);
      const from = join(root, file), to = join(dest, file);
      const stat = lstatSync(to, { throwIfNoEntry: false });
      if (stat && !stat.isFile()) throw Error('Expected a regular file at ' + to);
      if (stat && readFileSync(from).equals(readFileSync(to))) { unchanged.push(file); continue; }
      if (stat && !force) { skipped.push(file); continue; }
      copyFileSync(from, to, force ? 0 : constants.COPYFILE_EXCL);
      copied.push(file);
    }
  }
  for (const name of new Set(names)) visit(name);
  return { dest, copied, skipped, unchanged };
}

export function installSkills(targetDir, options) {
  return installSkillsWithReport(targetDir, options).dest;
}

export function main(args) {
  if (args[0] === '--list') { console.log(workflows.join('\n')); return; }
  const [target, ...names] = args;
  const report = installSkillsWithReport(target, names.length ? { names } : {});
  console.log(JSON.stringify(report, null, 2));
  if (report.skipped.length) process.exitCode = 2;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main(process.argv.slice(2));

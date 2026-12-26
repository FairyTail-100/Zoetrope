// Compatibility entry point for existing source-checkout users.
import { installSkillsWithReport } from '../skills/install.mjs';
export { installSkills, installSkillsWithReport } from '../skills/install.mjs';

if (process.argv[1]?.endsWith('install-skills.ts')) {
  const args = process.argv.slice(2);
  const report = installSkillsWithReport(args.find(arg => !arg.startsWith('--')), {
    force: args.includes('--force'),
  });
  console.log(JSON.stringify(report, null, 2));
  if (report.skipped.length) process.exitCode = 2;
}

// Copies the compiled Goal Budget Planner scripts into the skill folder.
// Run through: npm run build
import { copyFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const target = "plugins/goal-budget-planner/skills/goal-budget-planner/scripts";
mkdirSync(target, { recursive: true });
for (const name of ["cost", "usage", "settings"]) {
  copyFileSync(join("dist/src/goal-budget-planner", `${name}.js`), join(target, `${name}.mjs`));
}
process.stdout.write(`Bundled Goal Budget Planner scripts: ${target}\n`);

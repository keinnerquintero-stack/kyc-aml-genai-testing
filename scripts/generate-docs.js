'use strict';
/**
 * Renders the machine-readable requirements and scenarios into readable docs:
 *   docs/01-requirements.md and docs/04-test-scenarios.md
 */
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const { requirements, project, source } = JSON.parse(fs.readFileSync(path.join(root, 'requirements', 'requirements.json'), 'utf8'));
const scenarios = require(path.join(root, 'test', 'scenarios', 'test-scenarios.js'));

const cats = [...new Set(requirements.map((r) => r.category))];
const r = [`# 01. Requirements`, '', `**Project:** ${project}  `, `**Source:** ${source}  `, '**Machine-readable version:** `requirements/requirements.json` (used by the RTM script).', ''];
r.push('Priorities use MoSCoW (Must, Should, Could). Numbers marked in the acceptance criteria are training values to be confirmed by the bank\'s compliance team.', '');
r.push('| Category | Must | Should | Could | Total |', '|---|---:|---:|---:|---:|');
cats.forEach((c) => { const l = requirements.filter((x) => x.category === c); r.push(`| ${c} | ${l.filter((x) => x.priority === 'Must').length} | ${l.filter((x) => x.priority === 'Should').length} | ${l.filter((x) => x.priority === 'Could').length} | ${l.length} |`); });
r.push(`| **Total** | ${requirements.filter((x) => x.priority === 'Must').length} | ${requirements.filter((x) => x.priority === 'Should').length} | ${requirements.filter((x) => x.priority === 'Could').length} | ${requirements.length} |`, '');
cats.forEach((c) => {
  r.push(`## ${c}`, '', '| ID | Priority | Requirement | Acceptance criterion |', '|---|---|---|---|');
  requirements.filter((x) => x.category === c).forEach((x) => r.push(`| ${x.id} | ${x.priority} | **${x.title}.** ${x.description} | ${x.acceptance} |`));
  r.push('');
});
fs.writeFileSync(path.join(root, 'docs', '01-requirements.md'), r.join('\n'));

const s = ['# 04. Test scenarios', '', 'Predefined scenarios in Given/When/Then form. Source: `test/scenarios/test-scenarios.js` (Prompt 4.1). Each scenario is implemented by the listed Jest test cases.', ''];
s.push('| Scenario | Type | Requirements | Given | When | Then | Test cases |', '|---|---|---|---|---|---|---|');
scenarios.forEach((x) => s.push(`| **${x.id}** ${x.title} | ${x.type} | ${x.reqs.join(', ')} | ${x.given} | ${x.when} | ${x.then} | ${x.cases.join(', ')} |`));
s.push('', `Total: ${scenarios.length} scenarios, ${new Set(scenarios.flatMap((x) => x.cases)).size} test cases.`, '');
fs.writeFileSync(path.join(root, 'docs', '04-test-scenarios.md'), s.join('\n'));
console.log('Written docs/01-requirements.md and docs/04-test-scenarios.md');

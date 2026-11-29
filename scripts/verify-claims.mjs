#!/usr/bin/env node
/**
 * verify-claims.mjs — structural contract for every case study.
 * A case study without three decisions and a limits section is not a case study.
 */
import { readFileSync } from 'node:fs';

const studies = JSON.parse(readFileSync('src/data/case-studies.json', 'utf8'));

const REQUIRED_SECTIONS = ['context', 'constraints', 'architecture', 'decisions', 'evidence'];
const problems = [];

for (const cs of studies) {
  const ids = new Set(cs.sections.map((section) => section.id));

  for (const id of REQUIRED_SECTIONS) {
    if (!ids.has(id)) problems.push(`${cs.slug}: missing section "${id}"`);
  }
  if (cs.decisions.length < 3) {
    problems.push(`${cs.slug}: ${cs.decisions.length} decisions, need at least 3`);
  }
  if (cs.limits.length < 2) {
    problems.push(`${cs.slug}: ${cs.limits.length} limits, need at least 2`);
  }
  if (!cs.metrics || cs.metrics.length < 3) {
    problems.push(`${cs.slug}: fewer than 3 evidence metrics`);
  }
  if (!cs.links || cs.links.length < 1) {
    problems.push(`${cs.slug}: no outbound links`);
  }
  for (const decision of cs.decisions) {
    if (!decision.cost || decision.cost.length < 20) {
      problems.push(`${cs.slug}: decision "${decision.title}" has no stated cost`);
    }
  }
}

if (problems.length) {
  console.error(`verify-claims: ${problems.length} problem(s)\n`);
  problems.forEach((p) => console.error(`  - ${p}`));
  process.exit(1);
}

console.log(`verify-claims: OK — ${studies.length} case studies, structured and honest.`);

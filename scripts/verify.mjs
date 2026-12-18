#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");
const manifestPath = path.join(repoRoot, "manifest.json");
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));

const args = new Set(process.argv.slice(2));
const checkInstall = args.has("--check-install");
const targetDir = process.env.TARGET_DIR || path.join(os.homedir(), ".gemini", "config", "skills");

const upstreamNames = manifest.skills.map((s) => s.upstreamName);
const upstreamNameSet = new Set(upstreamNames);
const sortedNamesForRegex = [...upstreamNames].sort((a, b) => b.length - a.length);
const slashSkillRe = new RegExp(
  `(?<![A-Za-z0-9_./:-])/(${sortedNamesForRegex.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})(?![A-Za-z0-9_/-])`,
  "g"
);
const siblingPathRe = new RegExp(
  `\\.\\./(${sortedNamesForRegex.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})/SKILL\\.md`,
  "g"
);
const skillToolOldRe = new RegExp(
  `Call the Skill tool[^\\n"]*["'\`](${sortedNamesForRegex.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})["'\`]`,
  "gi"
);
const corruptedLabelRe = /wayfinder:(research|prototype|grilling|task)_zh/g;
const cjkRe = /[\u4e00-\u9fff]/;

const errors = [];
const warnings = [];

function err(msg) {
  errors.push(msg);
}
function warn(msg) {
  warnings.push(msg);
}

function parseFrontmatter(content) {
  const m = content.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) return null;
  return { raw: m[1], body: m[2] };
}

function checkRelativeLinks(filePath, content) {
  // Strip fenced code blocks and inline code spans before checking links
  const stripped = content.replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]+`/g, "");
  const linkRe = /\[[^\]]*\]\(([^)]+)\)/g;
  let m;
  while ((m = linkRe.exec(stripped)) !== null) {
    let target = m[1].trim();
    if (!target || target.startsWith("http://") || target.startsWith("https://") || target.startsWith("#") || target.startsWith("mailto:")) {
      continue;
    }
    // Strip optional title and anchor
    target = target.split(/\s+/)[0].split("#")[0];
    if (!target) continue;
    // Ignore example/template repo paths (not skill-relative links)
    if (
      target.startsWith("docs/") ||
      target.startsWith("./docs/") ||
      target.startsWith("/docs/") ||
      target.startsWith("~/.") ||
      target.includes("<") ||
      target.includes("{") ||
      target.startsWith("path/to/")
    ) {
      continue;
    }
    const resolved = path.resolve(path.dirname(filePath), target);
    if (!fs.existsSync(resolved)) {
      err(`Broken relative link in ${path.relative(repoRoot, filePath)}: (${m[1]}) -> ${resolved}`);
    }
  }
}

const argHintSkills = new Set(["claude-handoff_zh", "handoff_zh", "loop-me_zh", "teach_zh"]);

let totalMdChecked = 0;
let totalYamlChecked = 0;

for (const skill of manifest.skills) {
  const skillDir = path.join(repoRoot, skill.localPath);
  if (!fs.existsSync(skillDir)) {
    err(`Missing skill directory: ${skill.localPath}`);
    continue;
  }

  // 1. Check all expected Markdown files
  for (const relMd of skill.mdFiles) {
    const mdPath = path.join(skillDir, relMd);
    if (!fs.existsSync(mdPath)) {
      err(`Missing markdown file: ${skill.localPath}/${relMd}`);
      continue;
    }
    totalMdChecked++;
    const content = fs.readFileSync(mdPath, "utf8");
    if (!content.trim()) {
      err(`Empty markdown file: ${skill.localPath}/${relMd}`);
      continue;
    }

    let bodyToCheck = content;
    if (relMd === "SKILL.md") {
      const fm = parseFrontmatter(content);
      if (!fm) {
        err(`Invalid or missing YAML frontmatter in ${skill.localPath}/SKILL.md`);
      } else {
        bodyToCheck = fm.body;
        const nameMatch = fm.raw.match(/^name:\s*(.+)$/m);
        const descMatch = fm.raw.match(/^description:\s*(.+)$/m);
        const dmiMatch = fm.raw.match(/^disable-model-invocation:\s*true\s*$/m);

        const actualName = nameMatch ? nameMatch[1].trim().replace(/^["']|["']$/g, "") : null;
        if (actualName !== skill.name) {
          err(`Frontmatter name mismatch in ${skill.localPath}/SKILL.md: expected "${skill.name}", got "${actualName}"`);
        }
        if (!descMatch) {
          err(`Missing description in ${skill.localPath}/SKILL.md`);
        } else {
          const descVal = descMatch[1].trim().replace(/^["']|["']$/g, "");
          if (!descVal.startsWith("[中文] ")) {
            err(`Description missing "[中文] " prefix in ${skill.localPath}/SKILL.md: ${descVal}`);
          }
          if (!cjkRe.test(descVal)) {
            err(`Description contains no Chinese characters in ${skill.localPath}/SKILL.md`);
          }
        }
        if (!dmiMatch) {
          err(`Missing "disable-model-invocation: true" in ${skill.localPath}/SKILL.md`);
        }
        if (argHintSkills.has(skill.name)) {
          const ahMatch = fm.raw.match(/^argument-hint:\s*(.+)$/m);
          if (!ahMatch) {
            err(`Missing argument-hint in ${skill.localPath}/SKILL.md`);
          } else if (!cjkRe.test(ahMatch[1])) {
            err(`argument-hint not translated to Chinese in ${skill.localPath}/SKILL.md: ${ahMatch[1]}`);
          }
        }
        if (skill.name === "pr_zh" && !/^metadata:/m.test(fm.raw)) {
          err(`Missing preserved metadata block in ${skill.localPath}/SKILL.md`);
        }
      }
    }

    if (!cjkRe.test(bodyToCheck)) {
      err(`Body contains no Chinese characters: ${skill.localPath}/${relMd}`);
    }

    // Check leaked English cross-skill references (outside fenced code blocks for slash checks, and everywhere for sibling path/skill tool)
    const nonCode = bodyToCheck.replace(/```[\s\S]*?```/g, "");
    for (const m of nonCode.matchAll(slashSkillRe)) {
      // Allow legitimate CLI/file examples like /pr in git URLs? Already filtered by lookbehind, report all hits for review
      err(`Possible un-suffixed slash command "/${m[1]}" in ${skill.localPath}/${relMd}`);
    }
    for (const m of bodyToCheck.matchAll(siblingPathRe)) {
      err(`Un-suffixed sibling skill path "../${m[1]}/SKILL.md" in ${skill.localPath}/${relMd}`);
    }
    for (const m of bodyToCheck.matchAll(skillToolOldRe)) {
      err(`Un-suffixed Skill tool invocation "${m[1]}" in ${skill.localPath}/${relMd}`);
    }
    for (const m of content.matchAll(corruptedLabelRe)) {
      err(`Corrupted protected label "${m[0]}" in ${skill.localPath}/${relMd}`);
    }

    checkRelativeLinks(mdPath, content);
  }

  // 2. Check agents/openai.yaml
  const yamlPath = path.join(skillDir, "agents", "openai.yaml");
  if (skill.hasOpenaiYaml) {
    if (!fs.existsSync(yamlPath)) {
      err(`Missing agents/openai.yaml in ${skill.localPath}`);
    } else {
      totalYamlChecked++;
      const y = fs.readFileSync(yamlPath, "utf8");
      if (!/display_name:/m.test(y) || !/short_description:/m.test(y)) {
        err(`Invalid agents/openai.yaml fields in ${skill.localPath}`);
      }
      if (!/allow_implicit_invocation:\s*false/m.test(y)) {
        err(`Missing allow_implicit_invocation: false in ${skill.localPath}/agents/openai.yaml`);
      }
      if (!cjkRe.test(y)) {
        err(`agents/openai.yaml not localized to Chinese in ${skill.localPath}`);
      }
    }
  } else if (fs.existsSync(yamlPath)) {
    err(`Unexpected agents/openai.yaml in ${skill.localPath} (upstream has none)`);
  }

  // 3. Check verbatim files
  for (const relVerb of skill.verbatimFiles) {
    const vp = path.join(skillDir, relVerb);
    if (!fs.existsSync(vp) || fs.statSync(vp).size === 0) {
      err(`Missing or empty verbatim file: ${skill.localPath}/${relVerb}`);
    }
  }
}

// 4. Special semantic checks
const wayfinderMd = path.join(repoRoot, "skills/wayfinder_zh/SKILL.md");
if (fs.existsSync(wayfinderMd)) {
  const wf = fs.readFileSync(wayfinderMd, "utf8");
  for (const lbl of ["wayfinder:research", "wayfinder:prototype", "wayfinder:grilling", "wayfinder:task"]) {
    if (!wf.includes(lbl)) {
      err(`Missing protected label "${lbl}" in skills/wayfinder_zh/SKILL.md`);
    }
  }
}

const setupMd = path.join(repoRoot, "skills/setup-matt-pocock-skills_zh/SKILL.md");
if (fs.existsSync(setupMd)) {
  const sm = fs.readFileSync(setupMd, "utf8");
  if (!sm.includes("triage_zh")) {
    err(`skills/setup-matt-pocock-skills_zh/SKILL.md should check for triage_zh folder`);
  }
}

// 5. Optional install symlink verification
let symlinksOk = 0;
let originalsOk = 0;
if (checkInstall) {
  for (const skill of manifest.skills) {
    const expectedTarget = path.join(repoRoot, skill.localPath);
    const linkPath = path.join(targetDir, skill.name);
    if (!fs.existsSync(linkPath)) {
      err(`Missing installed symlink: ${linkPath}`);
    } else {
      const st = fs.lstatSync(linkPath);
      if (!st.isSymbolicLink()) {
        err(`Installed path is not a symlink: ${linkPath}`);
      } else {
        const real = fs.readlinkSync(linkPath);
        if (real !== expectedTarget) {
          err(`Symlink mismatch for ${skill.name}: points to ${real}, expected ${expectedTarget}`);
        } else if (!fs.existsSync(path.join(linkPath, "SKILL.md"))) {
          err(`Symlink target SKILL.md unreadable: ${linkPath}/SKILL.md`);
        } else {
          symlinksOk++;
        }
      }
    }

    // Verify original English skill remains untouched real directory
    const origPath = path.join(targetDir, skill.upstreamName);
    if (fs.existsSync(origPath) && !fs.lstatSync(origPath).isSymbolicLink()) {
      originalsOk++;
    } else {
      warn(`Original English skill not found as real directory: ${origPath}`);
    }
  }
}

console.log(`Checked: ${manifest.skills.length} skills, ${totalMdChecked} markdown files, ${totalYamlChecked} openai.yaml files.`);
if (checkInstall) {
  console.log(`Install check (${targetDir}): ${symlinksOk}/${manifest.skills.length} *_zh symlinks valid, ${originalsOk}/${manifest.skills.length} English originals untouched.`);
}
if (warnings.length > 0) {
  console.log(`\nWarnings (${warnings.length}):`);
  for (const w of warnings) console.log(`  - ${w}`);
}
if (errors.length > 0) {
  console.error(`\nFAILED with ${errors.length} error(s):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log("ALL CHECKS PASSED.");

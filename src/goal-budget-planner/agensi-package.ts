#!/usr/bin/env node
// Builds the Agensi upload ZIP for Goal Budget Planner: one top-level folder, one SKILL.md,
// references, local scripts and the licence. Deterministic output. Node built-ins only.
import { mkdirSync, readFileSync, readdirSync, realpathSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { crc32, deflateRawSync } from "node:zlib";

export interface Entry { name: string; data: Buffer }

export const SKILL_NAME = "goal-budget-planner";
const SKILL_DIR = join("plugins", SKILL_NAME, "skills", SKILL_NAME);
const DOS_DATE = 0x0021; // 1980-01-01, so the archive is the same on every build

export function collectEntries(root = "."): Entry[] {
  const skill = join(root, SKILL_DIR);
  const entries: Entry[] = [{ name: "SKILL.md", data: readFileSync(join(skill, "SKILL.md")) }];
  for (const dir of ["references", "scripts"]) {
    for (const name of readdirSync(join(skill, dir)).sort()) {
      entries.push({ name: `${dir}/${name}`, data: readFileSync(join(skill, dir, name)) });
    }
  }
  entries.push({ name: "LICENSE", data: readFileSync(join(root, "LICENSE")) });
  return entries.map((entry) => ({ name: `${SKILL_NAME}/${entry.name}`, data: entry.data }));
}

export function buildZip(entries: Entry[]): Buffer {
  const parts: Buffer[] = [];
  const central: Buffer[] = [];
  let offset = 0;
  for (const entry of entries) {
    const name = Buffer.from(entry.name, "utf8");
    const packed = deflateRawSync(entry.data, { level: 9 });
    const sum = crc32(entry.data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6);
    local.writeUInt16LE(8, 8);
    local.writeUInt16LE(0, 10);
    local.writeUInt16LE(DOS_DATE, 12);
    local.writeUInt32LE(sum, 14);
    local.writeUInt32LE(packed.length, 18);
    local.writeUInt32LE(entry.data.length, 22);
    local.writeUInt16LE(name.length, 26);
    parts.push(local, name, packed);
    const head = Buffer.alloc(46);
    head.writeUInt32LE(0x02014b50, 0);
    head.writeUInt16LE(20, 4);
    head.writeUInt16LE(20, 6);
    head.writeUInt16LE(0x0800, 8);
    head.writeUInt16LE(8, 10);
    head.writeUInt16LE(0, 12);
    head.writeUInt16LE(DOS_DATE, 14);
    head.writeUInt32LE(sum, 16);
    head.writeUInt32LE(packed.length, 20);
    head.writeUInt32LE(entry.data.length, 24);
    head.writeUInt16LE(name.length, 28);
    head.writeUInt32LE(offset, 42);
    central.push(head, name);
    offset += local.length + name.length + packed.length;
  }
  const directory = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(directory.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...parts, directory, end]);
}

function isMain(): boolean {
  const entry = process.argv[1];
  if (!entry) return false;
  try {
    return realpathSync(entry) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}

if (isMain()) {
  const output = process.argv[2] ?? join("dist", "agensi", `${SKILL_NAME}.zip`);
  const entries = collectEntries();
  mkdirSync(dirname(output), { recursive: true });
  writeFileSync(output, buildZip(entries));
  process.stdout.write(`Wrote ${output} with ${entries.length} files\n`);
}

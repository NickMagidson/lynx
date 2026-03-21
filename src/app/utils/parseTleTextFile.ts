import type { TleObject } from "./sgp4FromTle";

/**
 * Parses a Celestrak-style TLE text file: groups of three lines (name, line 1, line 2).
 * Empty lines are ignored. Invalid triplets are skipped.
 */
export function parseTleTextFile(content: string): TleObject[] {
  const lines = content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  const entries: TleObject[] = [];

  for (let i = 0; i + 2 < lines.length; i += 3) {
    const nameLine = lines[i];
    const line1 = lines[i + 1];
    const line2 = lines[i + 2];

    if (!line1.trimStart().startsWith("1") || !line2.trimStart().startsWith("2")) {
      continue;
    }

    const objectName = nameLine.replace(/^\s*0\s+/, "").trim() || undefined;

    entries.push({
      OBJECT_NAME: objectName,
      TLE_LINE1: line1,
      TLE_LINE2: line2,
    });
  }

  return entries;
}

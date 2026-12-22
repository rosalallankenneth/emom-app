import "dotenv/config";
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { isDeepStrictEqual } from "node:util";
import { PGlite } from "@electric-sql/pglite";
import { Client } from "pg";
import { MUSCLE_GROUPS } from "../src/lib/muscle-groups";
import { convertWorkouts, readSnapshot, type SnapshotRow } from "./convert-workouts";

const migration = "20261221160000_add_muscle_groups";

async function loadSource(userId: string, connectionString: string) {
  const source = new Client({ connectionString, connectionTimeoutMillis: 10000 });
  try {
    await source.connect();
    await source.query("BEGIN READ ONLY");
    try {
      return await readSnapshot(source, userId);
    } finally {
      await source.query("ROLLBACK");
    }
  } finally {
    await source.end();
  }
}

async function applyMigration(copy: PGlite, name: string) {
  await copy.exec(await readFile(`prisma/migrations/${name}/migration.sql`, "utf8"));
}

async function prepareCopy(copy: PGlite, userId: string, snapshot: SnapshotRow[]) {
  const folders = await readdir("prisma/migrations", { withFileTypes: true });
  const previous = folders.filter(dir => dir.isDirectory() && dir.name < migration);
  for (const name of previous.map(dir => dir.name).sort()) {
    await applyMigration(copy, name);
  }
  // No account details or authentication data are copied.
  await copy.query(`INSERT INTO "User" (id) VALUES ($1), ('other-owner')`, [userId]);
  // Migrated rows can have no exercise and must retain their assigned group.
  const hasAssignments = snapshot.some(row => row.muscleGroup !== null);
  if (hasAssignments) await applyMigration(copy, migration);
  await copy.query(`
    INSERT INTO "WorkoutSession"
    SELECT * FROM jsonb_populate_recordset(NULL::"WorkoutSession", $1::jsonb)
  `, [JSON.stringify(snapshot)]);
  await copy.exec(`
    INSERT INTO "WorkoutSession" (id, "userId", exercise, "workoutDate", "updatedAt")
    VALUES ('unowned', NULL, 'DIPS', CURRENT_DATE, now()),
           ('other', 'other-owner', 'PUSH_UPS', CURRENT_DATE, now())
  `);
  if (!hasAssignments) await applyMigration(copy, migration);
  assert.ok(isDeepStrictEqual(await readSnapshot(copy, userId), snapshot),
    "Schema migration or copy changed source values.");
}

async function rehearse(copy: PGlite, userId: string, snapshot: SnapshotRow[]) {
  await prepareCopy(copy, userId, snapshot);
  const outsideAccount = async () => (await copy.query(`
    SELECT to_jsonb(w) FROM "WorkoutSession" w
    WHERE "userId" IS DISTINCT FROM $1 ORDER BY id
  `, [userId])).rows;
  const untouched = await outsideAccount();
  const convert = () => copy.transaction(tx => convertWorkouts(tx, userId, snapshot));
  const pending = snapshot.filter(row => !row.muscleGroup).length;

  await assert.rejects(copy.transaction(async tx => {
    assert.equal(await convertWorkouts(tx, userId, snapshot), pending);
    throw new Error("Rehearsal rollback");
  }), /Rehearsal rollback/);
  assert.ok(isDeepStrictEqual(await readSnapshot(copy, userId), snapshot), "Rollback mismatch");

  const changed = await convert();
  assert.equal(changed, pending);
  const retry = await convert();
  assert.equal(retry, 0);
  const after = await readSnapshot(copy, userId);
  assert.ok(isDeepStrictEqual(await outsideAccount(), untouched), "Other workouts changed");

  const totals = (rows: SnapshotRow[]) => ({
    workouts: rows.length,
    days: new Set(rows.map(row => row.workoutDate.slice(0, 10))).size,
    minutes: rows.reduce((sum, row) => sum + row.durationMinutes, 0),
  });
  assert.deepEqual(totals(after), totals(snapshot));
  console.log({ ...totals(after), changed, retry });
  console.table(MUSCLE_GROUPS.map(group => ({
    group, ...totals(after.filter(row => row.muscleGroup === group)),
  })));
  console.log("Verified rollback, original fields, notes, ownership and repeat conversion.");
}

async function main() {
  const { DATABASE_URL, WORKOUT_AUDIT_USER_ID: userId } = process.env;
  if (!DATABASE_URL || !userId?.trim()) throw new Error("Set DATABASE_URL and WORKOUT_AUDIT_USER_ID.");
  const snapshot = await loadSource(userId, DATABASE_URL);
  if (!snapshot.length) throw new Error("No workouts found for this account.");
  // The read-only connection has closed. All DDL and DML run in memory only.
  const copy = new PGlite();
  try {
    await rehearse(copy, userId, snapshot);
  } finally {
    await copy.close();
  }
}

main().catch((error: Error & { code?: string }) => {
  console.error("Rehearsal failed:", error.code ?? "", error.message.replace(/postgres(ql)?:\/\/\S+/gi, "[private URL]"));
  process.exitCode = 1;
});

# Workout migration audit and recovery

## Phase 6 completed on 2026-12-22

The live database has migration `20261221160000_add_muscle_groups`. All 86
reviewed workouts were assigned in the same transaction as the schema change.
Prisma recorded the migration as applied and confirmed all six migrations
were current. The app now reads and writes `muscleGroup` directly. Keep the
legacy columns intact for historical reference.

The pre-migration backup is in the Windows user's private folder
`%LOCALAPPDATA%\EMOM-Backups\phase6-20261222-0819`. Keep these files private.

- `public.dump` is a PostgreSQL custom-format archive of all seven application
  tables in the public schema, including authentication data. It excludes
  Supabase-managed schemas.
- `workouts.json` contains the original workout rows, ordered by ID, from
  the same snapshot. `counts.json` contains the table counts.

An isolated restore matched all table counts and every original workout
field before conversion. The recovery rehearsal reproduced those original
rows. After conversion, the app returned the reviewed totals below, every
expected note and all ten filtered histories. The post-migration rehearsal
changed zero rows on both runs. Never reapply the migration to this database.

## Read-only checks

The audit previews one account. The rehearsal runs the schema migration and
conversion on an in-memory PostgreSQL copy. Neither command writes to Supabase.

Run from the project root with the app's existing `DATABASE_URL` in `.env`.
Use the intended account's exact User ID in the current PowerShell session.
Do not substitute an email or use the first account in the database.

```powershell
$env:WORKOUT_AUDIT_USER_ID = '<account ID>'
npm run audit:workouts
npm run preview:workouts
```

The first command after setting the ID prints totals. Compare `assigned`
with the entry count to verify coverage. Saved groups take precedence over
legacy fields. The second command also replaces
the local, Git-ignored [.workout-audit/preview.json](../.workout-audit/preview.json).
It contains workout dates, names, proposed note additions and lengths, but omits
the original note text and account and workout IDs. Treat it as private.
Check the exit code before using it. A failed connection can leave an older file.

| Exit | Meaning |
| --- | --- |
| 0 | All rows mapped and no validation flags. Compare totals with the approved snapshot. |
| 1 | Audit failed or the account had no entries. |
| 2 | Review the flagged entries before continuing. |

The query runs in a read-only transaction scoped by user ID and ends with
rollback. Dates use the calendar day stored by the app. A day counts once
overall and once for each group trained. Every entry contributes its full duration.

## Reviewed baseline

| Group | Entries | Distinct days | Minutes |
| --- | ---: | ---: | ---: |
| Chest | 24 | 19 | 309 |
| Back | 20 | 17 | 280 |
| Shoulders | 15 | 10 | 205 |
| Quads | 12 | 9 | 130 |
| Hamstrings | 7 | 7 | 85 |
| Core | 0 | 0 | 0 |
| Biceps | 0 | 0 | 0 |
| Triceps | 0 | 0 | 0 |
| Calves | 1 | 1 | 10 |
| Multiple | 7 | 6 | 130 |
| **Overall** | **86** | **54** | **1,149** |

All 51 standard entries and 35 custom entries matched the
[reviewed mapping](../src/lib/workout-mapping.ts). All 25 custom names use
exact matches, including the two original spellings “Diamong Pushups” and
“Lateral Raises and Rare Delt Flyes”. Unknown names need review. Never assign
an unknown movement to Multiple by default.

The original conversion kept existing notes character for character, added a blank line
where there was existing text, then appended the original movement and any
recorded reps/min and load. Nine entries already contained notes. The longest
resulting note was 68 characters. Never truncate a longer future note.

## Rehearse the conversion

With the same account ID set, run `npm run rehearse:workouts`. This reads
the account's full workout rows in a read-only transaction, then closes the
source connection. Only the in-memory copy receives writes. It recreates the
prior schema from the migration history, loads the selected rows, adds two
unrelated test workouts and applies the [schema migration](../prisma/migrations/20261221160000_add_muscle_groups/migration.sql).
For snapshots containing assigned groups, it applies the migration before
loading the rows to preserve their assignments.
Account credentials and other accounts' data are never copied.

The [conversion](../scripts/convert-workouts.ts) locks the selected workouts
and compares them with the supplied snapshot. It rejects unknown exercises,
changed rows and mismatched owners. An existing group is never overwritten.
The conversion checks the resulting rows against the expected values within
the transaction. Its caller must roll back on failure.

The [rehearsal](../scripts/rehearse-workouts.ts) forces a rollback, compares
all original values, then commits on the copy and repeats the conversion.
The Phase 2 run converted 86 workouts and changed zero on retry. The two
unrelated rows stayed unchanged. Compare the printed totals with the table
above after each new run. The copy disappears when the command exits.

The database requires an exercise or a muscle group during the transition.
Group-based validation requires a fixed group, a real date and 10–30 whole
minutes. Notes are optional and allow 2,000 characters.

## Historical transition format

Before Phase 6, new workouts used OTHER and stored a temporary first line
in notes with the format `[emom:muscle:v1:<workout ID>:<group>]`. The
conversion helper recognizes that format in old snapshots. Current app
writes never generate it. Edits preserve original exercise metadata.

## Checklist for any remaining legacy databases

1. Rehearse the conversion and recovery on an isolated copy first. Confirm
   the target project and account. Pause workout writes during the live
   snapshot and conversion. Repeat the preview, reconcile any changes since
   the baseline and resolve every flagged row before applying changes.
2. Capture a restorable database backup before changing the live schema.
   Keep a separate lossless export of every original WorkoutSession column
   for the selected account, ordered by ID, from one consistent snapshot.
   Include nulls, timestamps, owners, IDs, notes and all legacy fields.
   Store both outside the repository with restricted access. The preview
   lacks original values and cannot restore records.
3. Restore the backup into an isolated database. Compare the restored rows
   with the source export by ID and every column in both directions.
   Confirm matching owners, date counts, durations and totals. Stop if
   recovery has not been verified.
4. Use an additive schema change. In a transaction, lock the target rows,
   compare them with the snapshot again and only update reviewed legacy
   rows for this owner with no assigned group. Assign the group and append
   note details together. Skip assigned rows on retries. Keep other accounts
   and unowned rows untouched.
5. Before committing, match each ID to its expected group and exact proposed
   note. Verify every other original field, the ID set, dates, durations and
   per-group totals. Roll back the transaction on any discrepancy. A repeat
   conversion in rehearsal must update zero rows.

## Recovery

Keep writes paused through the application check. Before commit, roll back
the failed conversion. After commit, restore the verified snapshot to an
isolated database and compare it against affected rows. In a transaction
restore only the changed fields by original owner and ID from that snapshot,
including the original notes and timestamps, and clear the newly assigned
group for those originally unassigned. Verify equality with the original
export before committing. Keep the additive schema in place and use the
compatible previous app version until the issue is resolved.

If writes have resumed, preserve later changes and reconcile conflicts
individually before recovery. Never reset the live database, overwrite
unrelated accounts, delete workouts or strip note text by guessing a suffix.

import { z } from 'zod';

export const providers = ['github', 'leetcode'] as const;
export type Provider = (typeof providers)[number];
const dayMs = 86_400_000;
export const isoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((value) => {
    const parsed = new Date(value);
    return Number.isFinite(+parsed) && isoDay(parsed) === value;
  });
export const count = z.number().int().nonnegative();

export function isoDay(value: Date) {
  return value.toISOString().slice(0, 10);
}

export function activityWindow(now: Date) {
  const end = isoDay(now);
  const year = now.getUTCFullYear() - 1;
  const month = now.getUTCMonth();
  const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const anniversary = Date.UTC(
    year,
    month,
    Math.min(now.getUTCDate(), lastDay)
  );
  return { start: isoDay(new Date(anniversary + dayMs)), end };
}

export function calendarDates(start: string, end: string) {
  const first = Date.parse(start);
  const last = Date.parse(end);
  return Array.from(
    { length: Math.max(0, Math.round((last - first) / dayMs) + 1) },
    (_, index) => isoDay(new Date(first + dayMs * index))
  );
}

export const solvedSchema = z
  .object({ total: count, easy: count, medium: count, hard: count })
  .refine(({ total, easy, medium, hard }) => total === easy + medium + hard);

const snapshotSchema = z
  .object({
    provider: z.enum(providers),
    username: z.string().min(1),
    updatedAt: z.string().datetime(),
    start: isoDateSchema,
    end: isoDateSchema,
    counts: z.array(count.nullable()).max(366),
    followers: count.optional(),
    solved: solvedSchema.optional(),
    contestRating: z.number().finite().positive().optional(),
  })
  .superRefine((snapshot, ctx) => {
    const expected = activityWindow(new Date(snapshot.updatedAt));
    if (
      snapshot.start !== expected.start ||
      snapshot.end !== expected.end ||
      snapshot.counts.length !==
        calendarDates(expected.start, expected.end).length ||
      (snapshot.provider === 'github' &&
        (snapshot.solved || snapshot.contestRating)) ||
      (snapshot.provider === 'leetcode' && snapshot.followers !== undefined)
    ) {
      ctx.addIssue({
        code: 'custom',
        message: 'Invalid activity snapshot window or metrics',
      });
    }
  });
export type Snapshot = z.infer<typeof snapshotSchema>;
const stateSchema = z.object({
  snapshot: snapshotSchema.nullable(),
  failed: z.boolean(),
});
export type SnapshotState = z.infer<typeof stateSchema>;

export function readState(
  input: unknown,
  provider: Provider,
  username: string
): SnapshotState {
  const result = stateSchema.safeParse(input);
  if (!result.success) return { snapshot: null, failed: false };
  const { snapshot } = result.data;
  if (
    snapshot &&
    (snapshot.provider !== provider ||
      snapshot.username.toLowerCase() !== username.toLowerCase())
  ) {
    return { snapshot: null, failed: false };
  }
  return result.data;
}

export function applyRefresh(
  state: SnapshotState,
  snapshot: Snapshot | null
): SnapshotState {
  return snapshot && !snapshot.counts.includes(null)
    ? { snapshot, failed: false }
    : { snapshot: state.snapshot, failed: true };
}

export function isStale(state: SnapshotState, now: Date) {
  return Boolean(
    state.snapshot &&
    (state.failed ||
      state.snapshot.counts.includes(null) ||
      +now - Date.parse(state.snapshot.updatedAt) > 2 * dayMs)
  );
}

export function summarize(counts: Snapshot['counts']) {
  let total = 0;
  let active = 0;
  let longest = 0;
  let streak = 0;
  for (const value of counts) {
    if (value && value > 0) {
      total += value;
      active++;
      longest = Math.max(longest, ++streak);
    } else {
      streak = 0;
    }
  }
  return { total, active, longest, incomplete: counts.includes(null) };
}

export function calendarWeeks(snapshot: Snapshot) {
  const days = calendarDates(snapshot.start, snapshot.end).map(
    (date, index) => ({
      date,
      count: snapshot.counts[index] ?? null,
    })
  );
  const leading = new Date(snapshot.start).getUTCDay();
  const cells = [...Array<null>(leading).fill(null), ...days];
  return Array.from({ length: Math.ceil(cells.length / 7) }, (_, index) =>
    cells.slice(index * 7, index * 7 + 7)
  );
}

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  activityWindow,
  applyRefresh,
  calendarDates,
  calendarWeeks,
  isStale,
  readState,
  summarize,
  type Provider,
} from '../apps/web/src/lib/activity.ts';
import {
  normalizeGitHub,
  normalizeLeetCode,
} from '../apps/web/src/lib/activity-providers.ts';

const username = 'dwivedyaakash';
const now = new Date('2024-03-01T12:00:00Z');
const window = activityWindow(now);
const dates = calendarDates(window.start, window.end);

function github(days = dates.map((date) => ({ date, contributionCount: 0 }))) {
  return {
    user: {
      login: username,
      contributionsCollection: {
        contributionCalendar: {
          weeks: [{ contributionDays: days }],
        },
      },
    },
  };
}

function calendar(days: Record<string, number>) {
  return {
    submissionCalendar: JSON.stringify(
      Object.fromEntries(
        Object.entries(days).map(([date, count]) => [
          Date.parse(date) / 1000,
          count,
        ])
      )
    ),
  };
}

test('UTC periods include leap day, clamp anniversaries, and group weeks by Sunday', () => {
  assert.equal(dates.length, 366);
  assert.ok(dates.includes('2024-02-29'));
  assert.deepEqual(activityWindow(new Date('2024-02-29T23:59:00Z')), {
    start: '2023-03-01',
    end: '2024-02-29',
  });
  assert.equal(
    activityWindow(new Date('2024-01-01T01:00:00+02:00')).end,
    '2023-12-31'
  );
  const weeks = calendarWeeks(normalizeGitHub(github(), username, now));
  assert.equal(
    weeks[0]?.findIndex(Boolean),
    new Date(window.start).getUTCDay()
  );
  assert.equal(weeks.flat().filter(Boolean).length, dates.length);
});

test('GitHub detects missing days and does not join streaks across missing days or zeroes', () => {
  const raw = github([
    { date: '2023-12-30', contributionCount: 1 },
    { date: '2023-12-31', contributionCount: 2 },
    { date: '2024-01-01', contributionCount: 3 },
    { date: '2024-01-03', contributionCount: 4 },
    { date: '2024-01-04', contributionCount: 0 },
  ]);
  const snapshot = normalizeGitHub(raw, username, now);
  assert.deepEqual(summarize(snapshot.counts), {
    total: 10,
    active: 4,
    longest: 3,
    incomplete: true,
  });
  assert.throws(() => normalizeGitHub(raw, 'another-user', now));
  assert.throws(() =>
    normalizeGitHub(
      github([{ date: window.start, contributionCount: -1 }]),
      username,
      now
    )
  );
  assert.throws(() => normalizeGitHub(github([]), username, now));
});

test('LeetCode keeps submissions and unique solved separate across UTC years', () => {
  const matchedUser = {
    username,
    year2023: calendar({ '2023-12-31': 8 }),
    year2024: calendar({ '2024-01-01': 2, '2024-02-29': 1 }),
    submitStatsGlobal: {
      acSubmissionNum: [
        { difficulty: 'All', count: 7 },
        { difficulty: 'Easy', count: 4 },
        { difficulty: 'Medium', count: 2 },
        { difficulty: 'Hard', count: 1 },
      ],
    },
  };
  const snapshot = normalizeLeetCode(
    { matchedUser, userContestRanking: null },
    username,
    now
  );
  assert.equal(snapshot.solved?.total, 7);
  assert.equal(snapshot.contestRating, undefined);
  assert.deepEqual(summarize(snapshot.counts), {
    total: 11,
    active: 3,
    longest: 2,
    incomplete: false,
  });
  assert.throws(() =>
    normalizeLeetCode(
      {
        matchedUser: {
          ...matchedUser,
          year2024: {
            submissionCalendar: '{broken',
          },
        },
      },
      username,
      now
    )
  );
});

test('valid empty activity remains distinct from missing, stale, and malformed data', () => {
  const snapshot = normalizeLeetCode(
    {
      matchedUser: {
        username,
        year2023: calendar({}),
        year2024: calendar({}),
      },
    },
    username,
    now
  );
  assert.deepEqual(summarize(snapshot.counts), {
    total: 0,
    active: 0,
    longest: 0,
    incomplete: false,
  });
  assert.equal(snapshot.solved, undefined);
  const valid = readState({ snapshot, failed: false }, 'leetcode', username);
  assert.equal(isStale(valid, now), false);
  assert.equal(isStale(valid, new Date('2024-03-04Z')), true);
  const failed = applyRefresh(valid, null);
  assert.equal(isStale(failed, now), true);
  assert.equal(failed.snapshot?.updatedAt, now.toISOString());
  assert.equal(applyRefresh(failed, snapshot).failed, false);
  assert.equal(
    readState({ snapshot, failed: false }, 'github', username).snapshot,
    null
  );
  assert.equal(
    readState(
      { snapshot: { ...snapshot, counts: [] }, failed: false },
      'leetcode',
      username
    ).snapshot,
    null
  );
  assert.equal(
    applyRefresh(readState(null, 'github', username), null).snapshot,
    null
  );
});

const fixtureToken = 'fixture-token';
function run(
  directory: string,
  mode: string,
  time: string,
  { bootstrap = false, token = fixtureToken } = {}
) {
  const result = spawnSync(
    process.execPath,
    [
      '--import',
      'tsx',
      '--import',
      fileURLToPath(
        new URL('./fixtures/activity/refresh-fetch.mjs', import.meta.url)
      ),
      fileURLToPath(new URL('../scripts/refresh-activity.ts', import.meta.url)),
      ...(bootstrap ? ['--bootstrap'] : []),
    ],
    {
      encoding: 'utf8',
      env: {
        ...process.env,
        ACTIVITY_GITHUB_TOKEN: token,
        ACTIVITY_SNAPSHOT_DIR: directory,
        GITHUB_OUTPUT: '',
        QA_ACTIVITY_MODE: mode,
        QA_ACTIVITY_DATE: time,
      },
    }
  );
  assert.equal(result.status, 0, result.stderr);
  assert.ok(!`${result.stdout}${result.stderr}`.includes(fixtureToken));
  return result.stdout;
}

function load(directory: string, provider: Provider) {
  return readState(
    JSON.parse(readFileSync(join(directory, `${provider}.json`), 'utf8')),
    provider,
    username
  );
}

test('incomplete or failed refreshes retain complete snapshots across processes', () => {
  const temp = mkdtempSync(join(tmpdir(), 'portfolio-activity-'));
  try {
    const cold = join(temp, 'cold');
    run(cold, 'partial', '2024-03-01T12:00:00Z');
    for (const provider of ['github', 'leetcode'] as const) {
      assert.deepEqual(load(cold, provider), { snapshot: null, failed: true });
    }

    const seed = join(temp, 'first-run');
    const restored = join(temp, 'restored-run');
    run(seed, 'complete', '2024-02-29T12:00:00Z');
    const github = load(seed, 'github');
    const leetcode = load(seed, 'leetcode');
    assert.ok(github.snapshot);
    assert.ok(leetcode.snapshot);
    assert.equal(github.snapshot.start, '2023-03-01');
    assert.equal(github.snapshot.end, '2024-02-29');
    assert.equal(github.snapshot.updatedAt, '2024-02-29T12:00:00.000Z');
    assert.deepEqual(summarize(github.snapshot.counts), {
      total: 3,
      active: 1,
      longest: 1,
      incomplete: false,
    });
    assert.ok(leetcode.snapshot.counts.every((count) => count === 0));
    cpSync(seed, restored, { recursive: true });

    for (const mode of ['partial', 'fail']) {
      const log = run(restored, mode, '2024-03-01T12:00:00Z');
      assert.doesNotMatch(log, /: refreshed/);
      assert.match(
        log,
        mode === 'partial' ? /Incomplete calendar/ : /github: HTTP 401/
      );
      assert.deepEqual(load(restored, 'github'), { ...github, failed: true });
      assert.deepEqual(load(restored, 'leetcode'), {
        ...leetcode,
        failed: true,
      });
      assert.equal(
        isStale(load(restored, 'github'), new Date('2024-03-01T12:00:00Z')),
        true
      );
    }

    run(restored, 'recover-github', '2024-03-02T12:00:00Z');
    const recovered = load(restored, 'github');
    assert.equal(recovered.failed, false);
    assert.equal(recovered.snapshot?.start, '2023-03-03');
    assert.equal(recovered.snapshot?.end, '2024-03-02');
    assert.equal(recovered.snapshot?.updatedAt, '2024-03-02T12:00:00.000Z');
    assert.equal(recovered.snapshot?.counts[0], 0);
    assert.equal(recovered.snapshot?.counts.at(-1), 3);
    assert.deepEqual(load(restored, 'leetcode'), { ...leetcode, failed: true });
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

test('bootstrap seeds an empty cache and refreshes only providers without complete data', () => {
  const temp = mkdtempSync(join(tmpdir(), 'portfolio-bootstrap-'));
  try {
    const cold = run(temp, 'complete', '2024-03-01T12:00:00Z', {
      bootstrap: true,
      token: '',
    });
    assert.match(
      cold,
      /github: ACTIVITY_GITHUB_TOKEN is missing; no usable snapshot/
    );
    assert.match(cold, /leetcode: refreshed/);
    assert.equal(load(temp, 'github').snapshot, null);
    const leetcode = load(temp, 'leetcode');
    assert.ok(leetcode.snapshot);

    const next = run(temp, 'recover-github', '2024-03-02T12:00:00Z', {
      bootstrap: true,
    });
    assert.match(next, /github: refreshed/);
    assert.doesNotMatch(next, /leetcode:/);
    assert.equal(
      load(temp, 'github').snapshot?.updatedAt,
      '2024-03-02T12:00:00.000Z'
    );
    assert.deepEqual(load(temp, 'leetcode'), leetcode);
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

test('static build uses saved activity and distinguishes invalid and missing snapshots', () => {
  const temp = mkdtempSync(join(tmpdir(), 'portfolio-static-activity-'));
  const snapshots = join(temp, 'snapshots');
  const output = join(temp, 'dist');
  function build() {
    const result = spawnSync(
      'pnpm',
      ['--filter', '@portfolio/web', 'build', '--outDir', output],
      {
        encoding: 'utf8',
        env: {
          ...process.env,
          ACTIVITY_SNAPSHOT_DIR: snapshots,
          ACTIVITY_GITHUB_TOKEN: fixtureToken,
          PUBLIC_EMAILJS_SERVICE_ID: '',
          PUBLIC_EMAILJS_TEMPLATE_ID: '',
          PUBLIC_EMAILJS_PUBLIC_KEY: '',
        },
      }
    );
    assert.equal(result.status, 0, result.stderr);
    assert.ok(!`${result.stdout}${result.stderr}`.includes(fixtureToken));
    for (const file of readdirSync(output, { recursive: true })) {
      if (/\.(html|js|json)$/.test(file)) {
        assert.ok(
          !readFileSync(join(output, file), 'utf8').includes(fixtureToken),
          file
        );
      }
    }
    return readFileSync(join(output, 'index.html'), 'utf8');
  }

  try {
    mkdirSync(snapshots);
    writeFileSync(join(snapshots, 'github.json'), '{broken');
    const missing = build();
    assert.equal(
      missing.match(/Activity is currently unavailable\./g)?.length,
      2
    );

    run(snapshots, 'complete', '2024-03-01T12:00:00Z', { bootstrap: true });
    const populated = build();
    assert.doesNotMatch(populated, /Activity is currently unavailable\./);
    assert.equal(populated.match(/Last successful update/g)?.length, 2);
    assert.match(populated, /2024-03-01T12:00:00\.000Z/);
    assert.match(populated, /No submissions in this period/);
    const activityHtml = populated.slice(
      populated.indexOf('id="activity"'),
      populated.indexOf('id="experience"')
    );
    assert.equal(activityHtml.match(/<rect\b/g)?.length, 732);
    for (const provider of ['github', 'leetcode']) {
      assert.ok(
        !readFileSync(join(snapshots, `${provider}.json`), 'utf8').includes(
          fixtureToken
        )
      );
    }
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});


test('GitHub normalizes optional follower count, accepts legacy snapshots, and retains cached followers on failure', () => {
  const withFollowers = normalizeGitHub(
    {
      user: {
        ...github().user,
        followers: { totalCount: 32 },
      },
    },
    username,
    now
  );
  assert.equal(withFollowers.followers, 32);
  const validWithFollowers = readState(
    { snapshot: withFollowers, failed: false },
    'github',
    username
  );
  assert.equal(validWithFollowers.snapshot?.followers, 32);

  // Older snapshots without followers remain valid
  const legacy = normalizeGitHub(github(), username, now);
  assert.equal(legacy.followers, undefined);
  assert.ok(readState({ snapshot: legacy, failed: false }, 'github', username).snapshot);

  // Failed refresh retains prior snapshot including followers
  const failed = applyRefresh(validWithFollowers, null);
  assert.equal(failed.failed, true);
  assert.equal(failed.snapshot?.followers, 32);

  // Reject invalid follower counts and LeetCode snapshots with followers
  assert.equal(
    readState(
      { snapshot: { ...withFollowers, followers: -1 }, failed: false },
      'github',
      username
    ).snapshot,
    null
  );
  assert.equal(
    readState(
      { snapshot: { ...withFollowers, provider: 'leetcode' }, failed: false },
      'leetcode',
      username
    ).snapshot,
    null
  );

  // Genuine follower count of 0 is preserved as 0, not treated as missing
  const zeroFollowers = normalizeGitHub(
    { user: { ...github().user, followers: { totalCount: 0 } } },
    username,
    now
  );
  assert.equal(zeroFollowers.followers, 0);
  assert.equal(
    readState({ snapshot: zeroFollowers, failed: false }, 'github', username)
      .snapshot?.followers,
    0
  );
});

test('refresh loads the root .env while respecting inherited environment', () => {
  const temp = mkdtempSync(join(tmpdir(), 'portfolio-env-'));
  try {
    const script = fileURLToPath(new URL('../scripts/refresh-activity.ts', import.meta.url));
    const fakeRoot = join(temp, 'project');
    mkdirSync(join(fakeRoot, 'scripts'), { recursive: true });
    cpSync(script, join(fakeRoot, 'scripts/refresh-activity.ts'));
    const source = readFileSync(join(fakeRoot, 'scripts/refresh-activity.ts'), 'utf8');
    assert.match(source, /loadEnvFile\(fileURLToPath\(new URL\('\.\.\/\.env', import\.meta\.url\)\)\)/);
    writeFileSync(join(fakeRoot, '.env'), 'ACTIVITY_GITHUB_TOKEN=env-fixture\n');
    const code = "import { loadEnvFile } from 'node:process'; loadEnvFile(process.argv[1]); if (process.env.ACTIVITY_GITHUB_TOKEN !== process.argv[2]) process.exit(1);";
    for (const [inherited, expected] of [['', 'env-fixture'], ['shell-fixture', 'shell-fixture']]) {
      const env = { ...process.env };
      if (inherited) env.ACTIVITY_GITHUB_TOKEN = inherited;
      else delete env.ACTIVITY_GITHUB_TOKEN;
      assert.equal(spawnSync(process.execPath, ['--input-type=module', '-e', code, join(fakeRoot, '.env'), expected], { env }).status, 0);
    }
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

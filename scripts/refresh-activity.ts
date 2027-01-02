import { createHash } from 'node:crypto';
import { appendFile, mkdir, rename, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { loadEnvFile } from 'node:process';
import { fileURLToPath } from 'node:url';
import { siteConfig } from '../apps/web/src/config/site.ts';
import {
  activityWindow,
  applyRefresh,
  isStale,
  providers,
} from '../apps/web/src/lib/activity.ts';
import {
  activityPath,
  loadActivity,
} from '../apps/web/src/lib/activity-store.ts';
import {
  ActivitySourceError,
  fetchGitHub,
  fetchLeetCode,
} from '../apps/web/src/lib/activity-providers.ts';

try {
  loadEnvFile(fileURLToPath(new URL('../.env', import.meta.url)));
} catch (error) {
  if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
}

const now = new Date();
const readOnly = process.argv.includes('--fingerprint-only');
const bootstrap = process.argv.includes('--bootstrap');
const states = await Promise.all(
  providers.map(async (provider) => {
    const previous = await loadActivity(provider, '.activity');
    if (
      readOnly ||
      (bootstrap &&
        previous.snapshot &&
        !previous.snapshot.counts.includes(null))
    ) {
      return { state: previous, changed: false };
    }

    const username = siteConfig.activityUsernames[provider];
    const result = await (
      provider === 'github'
        ? fetchGitHub(username, now, process.env.ACTIVITY_GITHUB_TOKEN)
        : fetchLeetCode(username, now)
    ).then(
      (snapshot) => ({ snapshot, reason: '' }),
      (error: unknown) => ({
        snapshot: null,
        reason:
          error instanceof ActivitySourceError
            ? error.message
            : 'Invalid provider data',
      })
    );
    const finishedAt = new Date();
    // Don't stamp a response for yesterday as a snapshot for a new UTC day.
    const snapshot =
      result.snapshot && activityWindow(finishedAt).end === result.snapshot.end
        ? { ...result.snapshot, updatedAt: finishedAt.toISOString() }
        : null;
    const state = applyRefresh(previous, snapshot);
    if (state.failed) {
      const reason =
        result.reason ||
        (snapshot
          ? 'Incomplete calendar'
          : 'UTC window changed during refresh');
      const fallback = state.snapshot
        ? 'retaining cached snapshot'
        : 'no usable snapshot';
      console.log(`${provider}: ${reason}; ${fallback}`);
    } else {
      console.log(`${provider}: refreshed`);
    }
    const changed = JSON.stringify(previous) !== JSON.stringify(state);
    if (changed) {
      const path = activityPath(provider, '.activity');
      await mkdir(dirname(path), { recursive: true });
      await writeFile(`${path}.tmp`, JSON.stringify(state));
      await rename(`${path}.tmp`, path);
    }
    return { state, changed };
  })
);

const fingerprint = createHash('sha256')
  .update(
    JSON.stringify([
      process.env.GITHUB_SHA,
      states.map(({ state }) => [state.snapshot, isStale(state, now)]),
    ])
  )
  .digest('hex');
if (process.env.GITHUB_OUTPUT) {
  await appendFile(
    process.env.GITHUB_OUTPUT,
    `fingerprint=${fingerprint}\ncache_changed=${states.some(({ changed }) => changed)}\n`
  );
}

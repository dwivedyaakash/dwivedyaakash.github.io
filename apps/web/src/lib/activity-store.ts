import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { siteConfig } from '../config/site.ts';
import { readState, type Provider } from './activity.ts';

export function activityPath(provider: Provider, fallbackDirectory: string) {
  return resolve(
    process.env.ACTIVITY_SNAPSHOT_DIR ?? fallbackDirectory,
    `${provider}.json`
  );
}

export async function loadActivity(
  provider: Provider,
  fallbackDirectory: string
) {
  const raw = await readFile(
    activityPath(provider, fallbackDirectory),
    'utf8'
  ).then(
    (text): unknown => {
      try {
        return JSON.parse(text);
      } catch {
        return null;
      }
    },
    () => null
  );
  return readState(raw, provider, siteConfig.activityUsernames[provider]);
}

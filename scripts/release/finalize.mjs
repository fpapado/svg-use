/**
 * Creates the git tag and GitHub release for each version that is live on npm,
 * but not tagged yet. This is separate from staging, because a staged version
 * might be approved much later, or rejected.
 *
 * Usage: node scripts/release/finalize.mjs [--dry-run]
 *
 * Needs an authenticated `gh`, and a full clone with tags. Safe to re-run.
 */
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';

const REPO = 'fpapado/svg-use';
const WORKFLOW = '.github/workflows/release.yaml';
const REGISTRY = 'https://registry.npmjs.org';
/** Older versions were tagged when publishing, or predate our use of tags */
const SINCE = Date.parse('2026-12-23T00:00:00Z');
/** Published by npm itself, when a new package is created by staging it */
const PLACEHOLDER_VERSION = '0.0.0-stage';

const dryRun = process.argv.includes('--dry-run');

const run = (command, args, input) =>
  execFileSync(command, args, { encoding: 'utf8', input }).trim();

async function fetchJson(url) {
  const response = await fetch(url);
  if (response.status === 404) return undefined;
  if (!response.ok) throw new Error(`${url} replied with ${response.status}`);
  return response.json();
}

/** The commit a version was built from, according to its npm provenance */
async function getSourceCommit(name, version) {
  const response = await fetchJson(
    `${REGISTRY}/-/npm/v1/attestations/${encodeURIComponent(name)}@${version}`,
  );
  const attestation = response?.attestations.find(
    ({ predicateType }) => predicateType === 'https://slsa.dev/provenance/v1',
  );
  if (!attestation) throw new Error('live on npm without provenance');

  const { predicate } = JSON.parse(
    Buffer.from(attestation.bundle.dsseEnvelope.payload, 'base64').toString(),
  );
  const { externalParameters, resolvedDependencies } =
    predicate.buildDefinition;
  const { repository, path, ref } = externalParameters.workflow;
  if (
    repository !== `https://github.com/${REPO}` ||
    path !== WORKFLOW ||
    ref !== 'refs/heads/main'
  ) {
    throw new Error(`published from ${repository}, ${path}, ${ref}`);
  }

  const commit = resolvedDependencies[0].digest.gitCommit;
  // Throws if the commit is not in the history of main
  run('git', ['merge-base', '--is-ancestor', commit, 'origin/main']);
  return commit;
}

function getReleaseNotes(directory, version, commit) {
  const changelog = run('git', [
    'show',
    `${commit}:packages/${directory}/CHANGELOG.md`,
  ]);
  const section = changelog
    .split(/^## /m)
    .find((part) => part.startsWith(`${version}\n`));
  if (!section) throw new Error('no changelog entry');
  return section.slice(version.length).trim();
}

const tags = new Set(
  run('git', ['ls-remote', '--tags', 'origin'])
    .split('\n')
    .map((line) => line.split('refs/tags/')[1]),
);

for (const directory of readdirSync('packages')) {
  const { name } = JSON.parse(
    readFileSync(`packages/${directory}/package.json`, 'utf8'),
  );
  const metadata = await fetchJson(`${REGISTRY}/${encodeURIComponent(name)}`);

  for (const version of Object.keys(metadata?.versions ?? {})) {
    const tag = `${name}@${version}`;
    if (
      tags.has(tag) ||
      version === PLACEHOLDER_VERSION ||
      Date.parse(metadata.time[version]) < SINCE
    ) {
      continue;
    }

    try {
      const commit = await getSourceCommit(name, version);
      const notes = getReleaseNotes(directory, version, commit);
      console.log(
        `${dryRun ? 'Would release' : 'Releasing'} ${tag}, ${commit}`,
      );
      if (dryRun) continue;
      run(
        'gh',
        [
          ...['release', 'create', tag, '--repo', REPO, '--title', tag],
          ...['--target', commit, '--notes-file', '-'],
          ...(version.includes('-') ? ['--prerelease'] : []),
        ],
        notes,
      );
    } catch (error) {
      // Keep going, so that one version does not block the rest
      console.error(`Could not finalize ${tag}: ${error.message}`);
      process.exitCode = 1;
    }
  }
}

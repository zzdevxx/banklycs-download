(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.ReleaseContract = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const PROJECTS = {
    banklycs: {
      slug: 'banklycs',
      name: 'Banklycs',
      repo: 'zzdevxx/banklycs',
      apiUrl: 'https://api.github.com/repos/zzdevxx/banklycs/releases/latest',
      dbApiUrl: 'https://api.github.com/repos/zzdevxx/banklycs/releases/tags/v3.5.0',
      workerLatestUrl: 'https://zzdree.my.id/banklycs/sha256',
      fallback: {
        tag: 'v3.5.0',
        version: '3.5.0',
        asset: 'Banklycs-Setup-3.5.0.exe',
        size: 121814428,
        sha256: 'dbc95d7ef2160ee24a5d6c52fe242c88a86c81e3cace244028405e245037404c'
      },
      dbFallback: {
        tag: 'v3.5.0',
        version: '2026-12-08T07:14:09Z',
        asset: 'database_2026-12-08_07-14-09.db',
        size: 146845696,
        sha256: '758e432498ea251220535620c32aa51d065d3abdfabd0a62db6341d2bd25e91b'
      }
    }
  };

  const SHA256 = /^[a-f0-9]{64}$/i;
  const DIGEST_WITH_PREFIX = /^(?:sha256:)?([a-f0-9]{64})$/i;

  function normalizeDigest(value) {
    if (typeof value !== 'string') return null;
    const match = DIGEST_WITH_PREFIX.exec(value.trim());
    return match ? match[1] : null;
  }

  function isSha256(value) {
    return typeof value === 'string' && SHA256.test(value.trim());
  }

  function buildUrls(projectKey, tag, asset) {
    const project = PROJECTS[projectKey];
    if (!project) throw new Error(`Unknown project: ${projectKey}`);
    const safeTag = encodeURIComponent(String(tag));
    const safeAsset = encodeURIComponent(String(asset));
    return {
      releasePage: `https://github.com/${project.repo}/releases/tag/${safeTag}`,
      assetPage: `https://github.com/${project.repo}/releases/download/${safeTag}/${safeAsset}`,
      direct: `https://zzdree.my.id/${project.slug}/download/${safeAsset}?tag=${safeTag}`,
      checksum: `https://zzdree.my.id/${project.slug}/sha256?tag=${safeTag}`
    };
  }

  function parseChecksum(payload, expectedAssetName, expectedApp) {
    if (typeof payload === 'string') return { sha256: payload.trim() };
    if (!payload || typeof payload !== 'object') return null;
    if (expectedApp && payload.app && payload.app !== expectedApp) return null;

    if (!Array.isArray(payload.assets)) {
      const digest = normalizeDigest(payload.sha256 || payload.checksum || payload.digest);
      if (!digest) return null;
      return {
        sha256: digest,
        tag: payload.tag || payload.release_tag || null,
        name: payload.name || payload.asset || payload.asset_name || null,
        size: payload.size,
        source: payload.source || null,
        app: payload.app || null
      };
    }

    const entries = payload.assets.filter((entry) => entry && typeof entry.name === 'string');
    const matches = typeof expectedAssetName === 'string'
      ? entries.filter((entry) => entry.name === expectedAssetName)
      : entries;
    if (matches.length !== 1) return null;

    const entry = matches[0];
    const digest = normalizeDigest(entry.sha256 || entry.checksum || entry.digest);
    if (!digest) return null;

    return {
      sha256: digest,
      tag: payload.tag || payload.release_tag || null,
      name: entry.name,
      size: entry.size,
      source: payload.source || null,
      app: payload.app || null
    };
  }

  function makeRelease(projectKey, snapshot, source, verified) {
    const urls = buildUrls(projectKey, snapshot.tag, snapshot.asset);
    return {
      tag: snapshot.tag,
      version: snapshot.version || String(snapshot.tag).replace(/^v/, ''),
      asset: snapshot.asset,
      size: snapshot.size,
      sha256: snapshot.sha256,
      source,
      verified,
      githubRelease: urls.releasePage,
      githubAsset: urls.assetPage,
      direct: urls.direct,
      checksumUrl: urls.checksum
    };
  }

  function fallbackResult(projectKey, snapshot, message) {
    return {
      status: 'fallback',
      source: 'fallback',
      verified: true,
      message,
      release: makeRelease(projectKey, snapshot, 'fallback', true)
    };
  }

  function resolveRelease(projectKey, apiRelease, checksumPayload, options) {
    const settings = options || {};
    const project = PROJECTS[projectKey];
    const snapshot = settings.type === 'database' ? project.dbFallback : project.fallback;
    const offline = settings.reason ? ` (${settings.reason})` : '';

    if (!apiRelease || typeof apiRelease.tag_name !== 'string' || !Array.isArray(apiRelease.assets)) {
      return fallbackResult(projectKey, snapshot, `GitHub metadata is unavailable${offline}. The latest public snapshot is shown.`);
    }

    const tag = apiRelease.tag_name;
    const expectedAsset = snapshot.asset;
    const extension = expectedAsset.slice(expectedAsset.lastIndexOf('.')).toLowerCase().replace('.', '\\.');
    const extensionPattern = new RegExp(`${extension}$`, 'i');
    const asset = apiRelease.assets.find((item) => item && item.name === expectedAsset) ||
      (tag === snapshot.tag ? null : apiRelease.assets.find((item) => item && typeof item.name === 'string' && extensionPattern.test(item.name)));

    if (!asset || typeof asset.name !== 'string') {
      return fallbackResult(projectKey, snapshot, 'The installer asset was not found in the GitHub release. The latest public snapshot is shown.');
    }

    const checksum = parseChecksum(checksumPayload, asset.name, projectKey);
    if (!checksum || !isSha256(checksum.sha256)) {
      return fallbackResult(projectKey, snapshot, 'The checksum is unavailable or invalid. The latest public snapshot is shown.');
    }

    if (checksum.tag && checksum.tag !== tag) {
      return fallbackResult(projectKey, snapshot, 'The checksum response tag does not match the GitHub release tag. The latest public snapshot is shown.');
    }

    if (checksum.name && checksum.name !== asset.name) {
      return fallbackResult(projectKey, snapshot, 'The checksum filename does not match the GitHub asset. The latest public snapshot is shown.');
    }

    const urls = buildUrls(projectKey, tag, asset.name);
    if (asset.browser_download_url !== urls.assetPage) {
      return fallbackResult(projectKey, snapshot, 'The GitHub asset URL is outside the allowlist. The latest public snapshot is shown.');
    }

    if (!Number.isInteger(asset.size) || asset.size <= 0) {
      return fallbackResult(projectKey, snapshot, 'The GitHub asset size is invalid. The latest public snapshot is shown.');
    }

    const hasChecksumSize = checksum.size !== undefined && checksum.size !== null && checksum.size !== '';
    if (hasChecksumSize) {
      const checksumSize = Number(checksum.size);
      if (!Number.isInteger(checksumSize) || checksumSize <= 0) {
        return fallbackResult(projectKey, snapshot, 'The checksum size is invalid. The latest public snapshot is shown.');
      }
      if (checksumSize !== asset.size) {
        return fallbackResult(projectKey, snapshot, 'The checksum size does not match the GitHub asset. The latest public snapshot is shown.');
      }
    }

    if (tag === snapshot.tag && checksum.sha256.toLowerCase() !== snapshot.sha256.toLowerCase()) {
      return fallbackResult(projectKey, snapshot, 'The release checksum differs from the public snapshot checksum. The verified snapshot is shown.');
    }

    const exactMatch = tag === snapshot.tag &&
      asset.name === snapshot.asset &&
      asset.size === snapshot.size &&
      checksum.sha256.toLowerCase() === snapshot.sha256.toLowerCase();

    const release = makeRelease(projectKey, {
      tag,
      version: tag === snapshot.tag ? snapshot.version : tag.replace(/^v/, ''),
      asset: asset.name,
      size: asset.size,
      sha256: checksum.sha256
    }, 'api', exactMatch);

    return {
      status: 'ready',
      source: exactMatch ? 'snapshot' : 'api',
      verified: exactMatch,
      release,
      checksumSource: checksum.source || null,
      message: exactMatch
        ? 'Version, size, and checksum match the public release snapshot.'
        : 'GitHub release loaded. Checksum received from the portal, not yet matched with the local snapshot.'
    };
  }

  function createReleaseController(projectKey, settings) {
    const options = settings || {};
    const project = PROJECTS[projectKey];
    const fetchJson = options.fetchJson;
    const apply = options.apply;
    const releaseApiUrl = options.type === 'database' && project.dbApiUrl ? project.dbApiUrl : project.apiUrl;
    let generation = 0;

    return {
      async load() {
        const requestId = ++generation;
        apply({ status: 'loading', source: 'loading', message: 'Loading release metadata from GitHub and the portal...' });

        let apiRelease = null;
        let checksumPayload = null;
        let failure = null;
        try {
          apiRelease = await fetchJson(releaseApiUrl);
        } catch (error) {
          failure = error && error.message ? error.message : 'request failed';
        }
        if (requestId !== generation) return { stale: true };

        if (!apiRelease && options.type !== 'database' && project.workerLatestUrl) {
          try {
            const workerPayload = await fetchJson(project.workerLatestUrl);
            if (requestId !== generation) return { stale: true };
            if (workerPayload && typeof workerPayload.tag === 'string' && Array.isArray(workerPayload.assets)) {
              apiRelease = {
                tag_name: workerPayload.tag,
                assets: workerPayload.assets
                  .filter((item) => item && typeof item.name === 'string')
                  .map((item) => ({
                    name: item.name,
                    size: item.size,
                    browser_download_url: buildUrls(projectKey, workerPayload.tag, item.name).assetPage
                  }))
              };
              checksumPayload = workerPayload;
              failure = null;
            }
          } catch (workerError) {
            if (requestId !== generation) return { stale: true };
            failure = failure || (workerError && workerError.message ? workerError.message : 'portal failed');
          }
        }
        if (requestId !== generation) return { stale: true };

        if (!checksumPayload && apiRelease && typeof apiRelease.tag_name === 'string') {
          const urls = buildUrls(projectKey, apiRelease.tag_name, 'placeholder');
          try {
            checksumPayload = await fetchJson(urls.checksum);
          } catch (error) {
            failure = failure || (error && error.message ? error.message : 'checksum failed');
          }
        }
        if (requestId !== generation) return { stale: true };

        const result = resolveRelease(projectKey, apiRelease, checksumPayload, {
          type: options.type,
          reason: failure
        });
        apply(result);
        return result;
      },
      cancel() {
        generation += 1;
      }
    };
  }

  return { PROJECTS, SHA256, buildUrls, parseChecksum, isSha256, resolveRelease, createReleaseController };
});

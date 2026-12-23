import { useEffect, useRef, useState } from 'react';
import { Capacitor, registerPlugin, PluginListenerHandle } from '@capacitor/core';
import SweepText from '@/components/SweepText';

const GITHUB_REPO = 'SomeonesGon/kana-input-trainer';
const RELEASES_API_URL = `https://api.github.com/repos/${GITHUB_REPO}/releases/latest`;
const APK_ASSET_NAME = 'kana-input-trainer.apk';

interface AppUpdaterPlugin {
  /** Returns the installed Android app version name (the release tag). */
  getVersion(): Promise<{ version: string }>;
  /** Downloads the APK from the URL and opens the Android installer. */
  downloadAndInstall(options: { url: string }): Promise<void>;
  addListener(
    eventName: 'downloadProgress',
    listener: (event: { percent: number }) => void
  ): Promise<PluginListenerHandle>;
}

const AppUpdater = registerPlugin<AppUpdaterPlugin>('AppUpdater');

interface AvailableUpdate {
  version: string;
  notes: string;
  downloadUrl: string;
  releaseUrl: string;
}

interface GitHubRelease {
  tag_name?: string;
  name?: string;
  body?: string;
  html_url?: string;
  draft?: boolean;
  prerelease?: boolean;
  assets?: Array<{ name?: string; browser_download_url?: string }>;
}

/** Parse a version tag such as "v0.1.4" or "1.2" into numeric parts. */
function parseVersion(value: string): number[] | null {
  const match = value.trim().match(/^v?(\d+)(?:\.(\d+))?(?:\.(\d+))?/i);
  if (!match) return null;
  return [
    Number(match[1] ?? 0),
    Number(match[2] ?? 0),
    Number(match[3] ?? 0),
  ];
}

/** Returns true when latest is strictly newer than current. */
export function isNewerVersion(latest: string, current: string): boolean {
  const next = parseVersion(latest);
  const now = parseVersion(current);
  if (!next || !now) return false;
  for (let i = 0; i < 3; i++) {
    const nextPart = next[i] ?? 0;
    const nowPart = now[i] ?? 0;
    if (nextPart > nowPart) return true;
    if (nextPart < nowPart) return false;
  }
  return false;
}

type UpdateStatus = 'idle' | 'downloading' | 'installing' | 'error';

/**
 * Checks GitHub Releases for a newer Android APK at app start and asks the user
 * before downloading and starting the install. It does nothing on the web app.
 */
export default function UpdatePrompt() {
  const [update, setUpdate] = useState<AvailableUpdate | null>(null);
  const [status, setStatus] = useState<UpdateStatus>('idle');
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState('');
  const listenerRef = useRef<PluginListenerHandle | null>(null);

  useEffect(() => {
    if (Capacitor.getPlatform() !== 'android') return;

    let cancelled = false;

    async function checkForUpdate() {
      try {
        const { version: currentVersion } = await AppUpdater.getVersion();
        const response = await fetch(RELEASES_API_URL, {
          headers: { Accept: 'application/vnd.github+json' },
          cache: 'no-store',
        });
        if (!response.ok) return;

        const release = (await response.json()) as GitHubRelease;
        if (cancelled || release.draft || release.prerelease) return;

        const latestVersion = release.tag_name ?? release.name ?? '';
        const asset = release.assets?.find((item) => item.name === APK_ASSET_NAME);
        const downloadUrl = asset?.browser_download_url;
        if (!latestVersion || !downloadUrl) return;
        if (!isNewerVersion(latestVersion, currentVersion)) return;

        setUpdate({
          version: latestVersion,
          notes: (release.body ?? '').trim(),
          downloadUrl,
          releaseUrl: release.html_url ?? `https://github.com/${GITHUB_REPO}/releases/latest`,
        });
      } catch {
        // Update checks are best-effort and must never disturb training.
      }
    }

    checkForUpdate();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    return () => {
      listenerRef.current?.remove();
    };
  }, []);

  if (!update) return null;

  function handleDismiss() {
    if (status === 'downloading' || status === 'installing') return;
    setUpdate(null);
  }

  async function handleUpdate() {
    if (!update || status === 'downloading' || status === 'installing') return;

    setStatus('downloading');
    setProgress(0);
    setMessage('');

    try {
      if (!listenerRef.current) {
        listenerRef.current = await AppUpdater.addListener('downloadProgress', (event) => {
          setProgress(Math.max(0, Math.min(100, Math.round(event.percent))));
        });
      }
      await AppUpdater.downloadAndInstall({ url: update.downloadUrl });
      setStatus('installing');
      setMessage('The Android installer is open. Confirm the install to finish updating.');
    } catch (error) {
      const err = error as { code?: string; message?: string };
      setStatus('error');
      setMessage(
        err.code === 'PERMISSION_REQUIRED'
          ? 'Allow installs from this app in the settings screen, then tap Update again.'
          : err.message || 'The update could not be installed. Try again.'
      );
    }
  }

  const busy = status === 'downloading' || status === 'installing';

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
      style={{
        backgroundColor: 'rgba(0, 0, 0, 0.65)',
        zIndex: 1060,
        backdropFilter: 'blur(3px)',
      }}
    >
      <div
        className="card shadow-lg p-3 p-sm-4 mx-3"
        style={{
          maxWidth: '480px',
          maxHeight: '92vh',
          overflowY: 'auto',
          width: '100%',
          backgroundColor: 'var(--bg-card, #ffffff)',
          color: 'var(--text-primary, #212529)',
          border: '1px solid var(--border-card, #dee2e6)',
          borderRadius: '12px',
        }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="update-prompt-title"
      >
        <div className="d-flex align-items-center justify-content-between pb-2 mb-3 border-bottom">
          <h2 id="update-prompt-title" className="h5 mb-0 fw-bold">
            <SweepText>Update available</SweepText>
          </h2>
          <button
            type="button"
            className="btn btn-sm btn-close"
            aria-label="Close update prompt"
            onClick={handleDismiss}
            disabled={busy}
          />
        </div>

        <p className="mb-2">
          <SweepText>{`Version ${update.version} is ready to install.`}</SweepText>
        </p>

        {update.notes && (
          <div
            className="small p-2 mb-3 border rounded-2"
            style={{
              maxHeight: '180px',
              overflowY: 'auto',
              whiteSpace: 'pre-wrap',
              backgroundColor: 'var(--bg-card-past, rgba(0, 0, 0, 0.04))',
              borderColor: 'var(--border-past, rgba(0, 0, 0, 0.15))',
            }}
          >
            {update.notes}
          </div>
        )}

        {status === 'downloading' && (
          <div className="mb-3">
            <div className="progress" style={{ height: '8px' }}>
              <div
                className="progress-bar"
                role="progressbar"
                aria-label="Update download progress"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progress}
                style={{ width: `${progress}%` }}
              />
            </div>
            <small className="text-muted d-block mt-1">
              <SweepText>{`Downloading update... ${progress}%`}</SweepText>
            </small>
          </div>
        )}

        {message && (
          <p
            className={`small mb-3 ${status === 'error' ? 'text-danger' : 'text-muted'}`}
            role="status"
          >
            {message}
          </p>
        )}

        <div className="d-flex gap-2 justify-content-end">
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm px-3"
            onClick={handleDismiss}
            disabled={busy}
          >
            <SweepText>{status === 'installing' ? 'Close' : 'Not now'}</SweepText>
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm px-3"
            onClick={handleUpdate}
            disabled={busy}
          >
            <SweepText>{status === 'downloading' ? 'Downloading...' : 'Update now'}</SweepText>
          </button>
        </div>
      </div>
    </div>
  );
}

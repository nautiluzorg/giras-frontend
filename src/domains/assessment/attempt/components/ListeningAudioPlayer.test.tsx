import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { AttemptAssetSnapshot } from '../types/attempt.types';

import ListeningAudioPlayer from './ListeningAudioPlayer';

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined;
}

describe('ListeningAudioPlayer', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    vi.spyOn(window.HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
    vi.spyOn(window.HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
  });

  afterEach(async () => {
    await act(async () => {
      root.unmount();
    });
    container.remove();
    vi.restoreAllMocks();
  });

  it('renders audio quota and calls onRecordPlay when clicked, updating remaining plays', async () => {
    const audioAsset: AttemptAssetSnapshot = {
      id: 42,
      asset_type: 'AUDIO',
      title: 'TOEFL Listening Track 1',
      file_url: 'https://cdn.example.invalid/track1.mp3',
      mime_type: 'audio/mpeg',
      file_size_bytes: 120000,
      duration_seconds: 45,
      max_plays: 2,
      play_count: 0,
      remaining_plays: 2,
      can_play: true,
      display_order: 1,
    };

    const onRecordPlay = vi.fn().mockResolvedValue({
      ...audioAsset,
      play_count: 1,
      remaining_plays: 1,
      can_play: true,
    });

    await act(async () => {
      root.render(<ListeningAudioPlayer asset={audioAsset} onRecordPlay={onRecordPlay} />);
    });

    expect(container.textContent).toContain('TOEFL Listening Track 1');
    expect(container.textContent).toContain('Sisa putar: 2 / 2');

    const playBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Putar Audio'),
    );
    expect(playBtn).toBeTruthy();

    await act(async () => {
      playBtn!.click();
    });

    expect(onRecordPlay).toHaveBeenCalledTimes(1);
    expect(onRecordPlay).toHaveBeenCalledWith(42);
    expect(container.textContent).toContain('Sisa putar: 1 / 2');
  });

  it('disables playback button when audio quota is exhausted and renders PDF link for DOCUMENT', async () => {
    const exhaustedAudio: AttemptAssetSnapshot = {
      id: 43,
      asset_type: 'AUDIO',
      title: 'Clip Exhausted',
      file_url: 'https://cdn.example.invalid/track2.mp3',
      mime_type: 'audio/mpeg',
      file_size_bytes: 90000,
      duration_seconds: 30,
      max_plays: 1,
      play_count: 1,
      remaining_plays: 0,
      can_play: false,
      display_order: 1,
    };

    await act(async () => {
      root.render(<ListeningAudioPlayer asset={exhaustedAudio} />);
    });

    expect(container.textContent).toContain('Kuota putar habis');
    const btn = container.querySelector('button');
    expect(btn?.disabled).toBe(true);

    const docAsset: AttemptAssetSnapshot = {
      id: 44,
      asset_type: 'DOCUMENT',
      title: 'Panduan Rumus.pdf',
      file_url: 'https://cdn.example.invalid/rumus.pdf',
      mime_type: 'application/pdf',
      file_size_bytes: 50000,
      duration_seconds: null,
      max_plays: 0,
      play_count: 0,
      remaining_plays: null,
      can_play: true,
      display_order: 2,
    };

    await act(async () => {
      root.render(<ListeningAudioPlayer asset={docAsset} />);
    });

    expect(container.textContent).toContain('Panduan Rumus.pdf');
    expect(container.textContent).toContain('Buka PDF');
  });
});

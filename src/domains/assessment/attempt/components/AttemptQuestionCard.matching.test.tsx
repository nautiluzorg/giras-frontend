import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { AttemptQuestionSnapshot } from '../types/attempt.types';

import AttemptQuestionCard from './AttemptQuestionCard';

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined;
}

const matchingQuestion: AttemptQuestionSnapshot = {
  id: 99,
  question_text: 'Jodohkan konsep keamanan dengan definisinya.',
  question_type: 'MATCHING',
  order: 4,
  weight: '10.000',
  options: [
    { id: 901, option_text: 'Hashing', order: 1 },
    { id: 902, option_text: 'TLS', order: 2 },
  ],
  matching_targets: ['Enkripsi transport', 'Fungsi satu arah'],
  saved_response: null,
};

describe('AttemptQuestionCard (MATCHING)', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(async () => {
    await act(async () => {
      root.unmount();
    });
    container.remove();
    // Clean up any MUI portal popover left in body
    document.querySelectorAll('[role="presentation"]').forEach((node) => node.remove());
  });

  it('renders MATCHING badge, left prompts, and triggers onMatchingChange when selecting a target', async () => {
    const onMatchingChange = vi.fn();

    await act(async () => {
      root.render(
        <AttemptQuestionCard
          question={matchingQuestion}
          answerValue={{ matchingAnswers: { '901': 'Fungsi satu arah' } }}
          isMarked={false}
          isSaving={false}
          isPendingLocal={false}
          disableCopyPaste={false}
          questionFontSize="1rem"
          optionFontSize="0.95rem"
          onToggleMark={vi.fn()}
          onSingleSelect={vi.fn()}
          onMultiToggle={vi.fn()}
          onTextChange={vi.fn()}
          onMatchingChange={onMatchingChange}
        />,
      );
    });

    const text = container.textContent ?? '';
    expect(text).toContain('Menjodohkan');
    expect(text).toContain('Hashing');
    expect(text).toContain('TLS');
    expect(text).toContain('Fungsi satu arah');
    // Ensure answer-key semantics are never leaked in active exam card
    expect(text).not.toContain('Kunci Pasangan');

    const comboboxes = container.querySelectorAll('[role="combobox"]');
    expect(comboboxes.length).toBe(2);

    // Open the second dropdown (for option 902: TLS)
    await act(async () => {
      comboboxes[1].dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    });

    const menuOptions = Array.from(document.body.querySelectorAll('[role="option"]'));
    const targetOption = menuOptions.find((el) => el.textContent?.includes('Enkripsi transport'));
    expect(targetOption).toBeTruthy();

    await act(async () => {
      targetOption!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });

    expect(onMatchingChange).toHaveBeenCalledTimes(1);
    expect(onMatchingChange).toHaveBeenCalledWith(99, 902, 'Enkripsi transport');
  });
});

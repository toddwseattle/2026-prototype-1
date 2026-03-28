import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';

import App, { formatCourierText, initialChords } from './App';

describe('Riff Master experience', () => {
  test('adds a chord when a measure is clicked', () => {
    render(<App />);
    const initialCards = screen.getAllByTestId('chord-card');
    const addButton = screen.getByTestId('add-measure-0');
    fireEvent.click(addButton);
    const updatedCards = screen.getAllByTestId('chord-card');
    expect(updatedCards.length).toBe(initialCards.length + 1);
  });

  test('dragging a chord updates its position display', () => {
    render(<App />);
    const svg = screen.getByLabelText('Tab staff');
    const stubRect = {
      width: 960,
      height: 260,
      top: 0,
      left: 0,
      right: 960,
      bottom: 260,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    };
    Object.defineProperty(svg, 'getBoundingClientRect', {
      configurable: true,
      value: () => stubRect,
    });

    const stringText = screen.getByTestId('string-c-demo-0');
    const originalX = Number(stringText.getAttribute('x'));
    fireEvent.pointerDown(stringText, { clientX: 100 });
    fireEvent.pointerMove(svg, { clientX: 220 });
    fireEvent.pointerUp(svg);

    const updatedText = screen.getByTestId('string-c-demo-0');
    const afterX = Number(updatedText.getAttribute('x'));
    expect(afterX).toBeGreaterThan(originalX);
  });

  test('formatCourierText renders the tablature header and six strings', () => {
    const formatted = formatCourierText('Test Riff', initialChords);
    expect(formatted).toContain('Riff: Test Riff');
    expect(formatted).toContain('e|');
    expect(formatted).toContain('B|');
    const lines = formatted.split('\n');
    expect(lines.length).toBeGreaterThan(1);
  });
});

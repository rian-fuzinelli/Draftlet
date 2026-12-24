import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Mark, Wordmark } from '../brand/Logo';

describe('Mark', () => {
  it('is decorative and keeps its aspect ratio', () => {
    const { container } = render(<Mark size={28} />);
    const svg = container.querySelector('svg')!;
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveAttribute('width', '28');
    expect(svg).toHaveAttribute('height', '32');
    expect(svg).toHaveClass('mark--animated');
  });

  it('can be still', () => {
    const { container } = render(<Mark animated={false} />);
    expect(container.querySelector('svg')).not.toHaveClass('mark--animated');
  });
});

describe('Wordmark', () => {
  it('spells the name next to the mark', () => {
    render(<Wordmark />);
    expect(screen.getByText('draftlet')).toBeInTheDocument();
  });
});

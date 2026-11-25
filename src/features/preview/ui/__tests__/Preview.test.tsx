import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Preview } from '../Preview';

describe('Preview', () => {
  it('renders Markdown as a labelled region', () => {
    render(<Preview source={'# Hello\n\n**bold** words'} label="Preview of Hello" />);
    const region = screen.getByRole('region', { name: 'Preview of Hello' });
    expect(region).toHaveClass('prose');
    expect(screen.getByRole('heading', { level: 1, name: 'Hello' })).toBeInTheDocument();
    expect(region.querySelector('strong')).toHaveTextContent('bold');
  });

  it('never lets a draft run scripts', () => {
    const { container } = render(<Preview source={'<img src=x onerror="alert(1)"><script>alert(2)</script>'} />);
    expect(container.querySelector('script')).toBeNull();
    expect(container.querySelector('img')).not.toHaveAttribute('onerror');
  });

  it('updates when the source changes', async () => {
    const { rerender } = render(<Preview source="first" />);
    rerender(<Preview source="## second" />);
    expect(await screen.findByRole('heading', { name: 'second' })).toBeInTheDocument();
  });

  it('forwards its ref to the rendered element', () => {
    const ref = createRef<HTMLDivElement>();
    render(<Preview ref={ref} source="x" className="extra" />);
    expect(ref.current).toHaveClass('prose', 'extra');
  });
});

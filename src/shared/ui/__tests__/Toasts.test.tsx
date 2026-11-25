import { describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { ToastProvider, useToast, type Toast } from '../Toasts';

function Pusher({ toast, ms }: { toast: Omit<Toast, 'id'>; ms?: number }) {
  const push = useToast();
  return <button onClick={() => push(toast, ms)}>Push</button>;
}

function setup(toast: Omit<Toast, 'id'>, ms?: number) {
  render(
    <ToastProvider>
      <Pusher toast={toast} ms={ms} />
    </ToastProvider>,
  );
  return () => fireEvent.click(screen.getByRole('button', { name: 'Push' }));
}

describe('ToastProvider', () => {
  it('announces messages in a polite live region', () => {
    const push = setup({ message: 'Saved in this browser.' });
    push();
    const region = screen.getByRole('status');
    expect(region).toHaveAttribute('aria-live', 'polite');
    expect(region).toHaveTextContent('Saved in this browser.');
  });

  it('dismisses a toast after its time is up', () => {
    vi.useFakeTimers();
    const push = setup({ message: 'Bye soon' }, 1000);
    push();
    expect(screen.getByText('Bye soon')).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(1001));
    expect(screen.queryByText('Bye soon')).not.toBeInTheDocument();
  });

  it('keeps toasts with an action longer, and runs the action once', () => {
    vi.useFakeTimers();
    const run = vi.fn();
    const push = setup({ message: 'Deleted', action: { label: 'Undo', run } }, 1000);
    push();
    act(() => vi.advanceTimersByTime(2000));
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(run).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('Deleted')).not.toBeInTheDocument();
  });

  it('shows at most three toasts', () => {
    const push = setup({ message: 'Hello' });
    for (let i = 0; i < 5; i++) push();
    expect(screen.getAllByText('Hello')).toHaveLength(3);
  });

  it('uses the tone as a modifier class', () => {
    const push = setup({ message: 'Exported', tone: 'export' });
    push();
    expect(screen.getByText('Exported').closest('.toast')).toHaveClass('toast--export');
  });
});

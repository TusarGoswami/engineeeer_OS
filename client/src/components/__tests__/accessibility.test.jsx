import { useState } from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import {
  Modal,
  Drawer,
  CommandPalette,
  Input,
  Select,
  Heatmap,
  ErrorBoundary,
} from '../index.js';

describe('Accessibility & Resilience Primitives', () => {
  beforeEach(() => {
    document.body.style.overflow = '';
  });

  it('traps Tab navigation in Modal and restores focus to opener on close', async () => {
    function ModalHarness() {
      const [open, setOpen] = useState(false);
      return (
        <div>
          <button type="button" onClick={() => setOpen(true)}>
            Open Dialog
          </button>
          <Modal
            isOpen={open}
            onClose={() => setOpen(false)}
            title="Accessible Modal"
            description="Keyboard focus check"
            footer={
              <>
                <button type="button" onClick={() => setOpen(false)}>
                  Cancel
                </button>
                <button type="button" onClick={() => setOpen(false)}>
                  Confirm
                </button>
              </>
            }
          >
            <input aria-label="Dialog Input" />
          </Modal>
        </div>
      );
    }

    render(<ModalHarness />);
    const opener = screen.getByRole('button', { name: 'Open Dialog' });
    opener.focus();
    fireEvent.click(opener);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');

    const closeBtn = screen.getByRole('button', { name: 'Close modal' });
    const confirmBtn = screen.getByRole('button', { name: 'Confirm' });

    await waitFor(() => {
      expect(closeBtn).toHaveFocus();
    });

    // Shift+Tab from first focusable wraps to last focusable inside modal
    fireEvent.keyDown(window, { key: 'Tab', shiftKey: true });
    expect(confirmBtn).toHaveFocus();

    // Tab from last focusable wraps back to first focusable inside modal
    fireEvent.keyDown(window, { key: 'Tab' });
    expect(closeBtn).toHaveFocus();

    // Escape closes modal and restores focus back to opener button
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await waitFor(() => {
      expect(opener).toHaveFocus();
    });
  });

  it('wires aria-labelledby and aria-describedby on Drawer and closes on Escape', async () => {
    const handleClose = vi.fn();
    render(
      <Drawer
        isOpen={true}
        onClose={handleClose}
        title="Study Threads"
        description="Previous conversations grounded in your syllabus"
      >
        <button type="button">Thread One</button>
      </Drawer>
    );

    const drawer = screen.getByRole('dialog');
    const titleId = drawer.getAttribute('aria-labelledby');
    const descId = drawer.getAttribute('aria-describedby');

    expect(titleId).toBeTruthy();
    expect(descId).toBeTruthy();
    expect(document.getElementById(titleId)).toHaveTextContent('Study Threads');
    expect(document.getElementById(descId)).toHaveTextContent(
      'Previous conversations grounded in your syllabus'
    );

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it('focuses CommandPalette search input and closes on Escape', async () => {
    const handleClose = vi.fn();
    render(
      <MemoryRouter>
        <CommandPalette isOpen={true} onClose={handleClose} userRole="student" />
      </MemoryRouter>
    );

    const input = screen.getByPlaceholderText(/Type a command or jump to a module/i);
    await waitFor(() => {
      expect(input).toHaveFocus();
    });

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it('connects Input and Select error messages via aria-describedby and role=alert', () => {
    render(
      <div>
        <Input
          id="email-field"
          label="Email Address"
          required
          error="Please enter a valid email"
        />
        <Input
          id="hint-field"
          label="Handle"
          helperText="Lowercase letters and digits only"
        />
        <Select
          id="branch-field"
          label="Branch"
          required
          error="Branch selection is required"
          options={[{ value: 'cse', label: 'Computer Science' }]}
        />
      </div>
    );

    const emailInput = screen.getByLabelText(/Email Address/i);
    expect(emailInput).toHaveAttribute('aria-invalid', 'true');
    expect(emailInput).toHaveAttribute('aria-describedby', 'email-field-error');
    const emailAlert = document.getElementById('email-field-error');
    expect(emailAlert).toHaveAttribute('role', 'alert');
    expect(emailAlert).toHaveTextContent('Please enter a valid email');

    const handleInput = screen.getByLabelText(/Handle/i);
    expect(handleInput).toHaveAttribute('aria-describedby', 'hint-field-helper');

    const branchSelect = screen.getByLabelText(/Branch/i);
    expect(branchSelect).toHaveAttribute('aria-describedby', 'branch-field-error');
    expect(document.getElementById('branch-field-error')).toHaveAttribute('role', 'alert');
  });

  it('reveals Heatmap tooltip details on keyboard focus and hides on blur', () => {
    const todayStr = new Date().toISOString().split('T')[0];
    const { container } = render(
      <Heatmap
        data={[{ date: todayStr, count: 5 }]}
        currentStreak={12}
        weeks={2}
      />
    );

    expect(screen.getByText('12d 🔥')).toBeInTheDocument();
    const cell = screen.getByLabelText(`${todayStr}: 5 activities`);

    fireEvent.focus(cell);
    const tooltip = container.querySelector('.hm-tooltip');
    expect(tooltip).toBeInTheDocument();
    expect(tooltip).toHaveTextContent(`${todayStr}: 5 contributions`);

    fireEvent.blur(cell);
    expect(container.querySelector('.hm-tooltip')).not.toBeInTheDocument();
  });

  it('catches runtime render failures in ErrorBoundary and supports reset recovery', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const onReset = vi.fn();

    function BrokenChild({ shouldThrow }) {
      if (shouldThrow) {
        throw new Error('Synthetic workspace failure');
      }
      return <div>Workspace healthy</div>;
    }

    const { rerender } = render(
      <ErrorBoundary onReset={onReset}>
        <BrokenChild shouldThrow={true} />
      </ErrorBoundary>
    );

    const alertBox = screen.getByRole('alert');
    expect(alertBox).toHaveTextContent('Something went wrong in this view');
    expect(alertBox).toHaveTextContent('Synthetic workspace failure');

    rerender(
      <ErrorBoundary onReset={onReset}>
        <BrokenChild shouldThrow={false} />
      </ErrorBoundary>
    );

    fireEvent.click(screen.getByRole('button', { name: /Reload Workspace/i }));
    expect(onReset).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Workspace healthy')).toBeInTheDocument();

    consoleSpy.mockRestore();
  });
});


import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Lenis from 'lenis';
import { SmoothScrollProvider } from '../../context/SmoothScrollProvider';
import Contact from './Contact';

const EMAIL = 'atharvmaske54@gmail.com';
const SUCCESS = "Thanks! I'll reply within 24 hours.";
const ERROR = `Something went wrong. Email me directly at ${EMAIL}`;

const renderContact = () =>
  render(
    <SmoothScrollProvider>
      <Contact />
    </SmoothScrollProvider>,
  );

const reply = (body, ok = true) => Promise.resolve({ ok, json: () => Promise.resolve(body) });

async function fillAndSend(user, { name = 'Ana', email = 'ana@example.com', message = 'Hello!' } = {}) {
  await user.type(screen.getByLabelText('Your name'), name);
  await user.type(screen.getByLabelText('Your email'), email);
  await user.type(screen.getByLabelText('Your message'), message);
  await user.click(screen.getByRole('button', { name: 'Send message' }));
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('Contact form', () => {
  it('has a visible label for every field and a polite status line', () => {
    renderContact();
    ['Your name', 'Your email', 'Your message'].forEach((label) => {
      expect(screen.getByLabelText(label)).toBeRequired();
    });
    expect(screen.getByLabelText('Your email')).toHaveAttribute('type', 'email');
    expect(document.querySelector('.contact__status')).toHaveAttribute('aria-live', 'polite');
  });

  it('does not send while required fields are empty or the email is invalid', async () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    const user = userEvent.setup();
    renderContact();

    await user.click(screen.getByRole('button', { name: 'Send message' }));
    expect(fetch).not.toHaveBeenCalled();
    expect(screen.getByLabelText('Your name')).toBeInvalid();

    await fillAndSend(user, { email: 'not-an-email' });
    expect(fetch).not.toHaveBeenCalled();
    expect(screen.getByLabelText('Your email')).toBeInvalid();
  });

  it('posts FormData with the access key, subject, sender name and honeypot to Web3Forms', async () => {
    const fetch = vi.fn(() => reply({ success: true }));
    vi.stubGlobal('fetch', fetch);
    const user = userEvent.setup();
    renderContact();
    await fillAndSend(user, { name: '  Ana  ' });

    const [url, options] = fetch.mock.calls[0];
    expect(url).toBe('https://api.web3forms.com/submit');
    expect(options.method).toBe('POST');
    const data = options.body;
    expect(data).toBeInstanceOf(FormData);
    expect(data.get('access_key')).toBe('4186373d-c1ca-4cc6-978b-d1a32ae2ca56');
    expect(data.get('subject')).toBe('New portfolio enquiry from Ana'); // name trimmed
    expect(data.get('from_name')).toBe('Atharv Maske Portfolio');
    expect(data.get('name')).toBe('  Ana  ');
    expect(data.get('email')).toBe('ana@example.com');
    expect(data.get('message')).toBe('Hello!');
    // The honeypot is an unticked checkbox, so people never send it...
    expect(data.has('botcheck')).toBe(false);
  });

  it('includes botcheck when a bot ticks the hidden honeypot (Web3Forms then rejects it)', async () => {
    const fetch = vi.fn(() => reply({ success: false }));
    vi.stubGlobal('fetch', fetch);
    const user = userEvent.setup();
    renderContact();
    const honeypot = document.querySelector('input[name="botcheck"]');
    expect(honeypot).toHaveAttribute('type', 'checkbox');
    expect(honeypot).toHaveAttribute('tabindex', '-1');
    honeypot.checked = true; // a bot fills every field
    await fillAndSend(user);
    expect(fetch.mock.calls[0][1].body.get('botcheck')).toBe('on');
  });

  it('disables the button and says "Sending..." while the request is in flight', async () => {
    let resolve;
    vi.stubGlobal('fetch', vi.fn(() => new Promise((r) => (resolve = r))));
    const user = userEvent.setup();
    renderContact();
    await fillAndSend(user);

    const button = screen.getByRole('button', { name: 'Sending...' });
    expect(button).toBeDisabled();

    await act(async () => resolve({ ok: true, json: () => Promise.resolve({ success: true }) }));
    expect(screen.getByRole('button', { name: 'Send message' })).toBeEnabled();
  });

  it('shows the success message and resets the form on success', async () => {
    vi.stubGlobal('fetch', vi.fn(() => reply({ success: true })));
    const user = userEvent.setup();
    renderContact();
    await fillAndSend(user);

    expect(await screen.findByText(SUCCESS)).toBeInTheDocument();
    expect(screen.getByLabelText('Your name')).toHaveValue('');
    expect(screen.getByLabelText('Your email')).toHaveValue('');
    expect(screen.getByLabelText('Your message')).toHaveValue('');
  });

  it.each([
    ['success: false with a reason', reply({ success: false, message: 'Invalid key' })],
    ['success: false without a reason', reply({ success: false })],
    ['an HTTP error status', reply({ success: true }, false)],
  ])('shows the error message (and keeps the text) for %s', async (_case, response) => {
    vi.stubGlobal('fetch', vi.fn(() => response));
    const user = userEvent.setup();
    renderContact();
    await fillAndSend(user);

    expect(await screen.findByText(ERROR)).toBeInTheDocument();
    expect(screen.getByLabelText('Your message')).toHaveValue('Hello!');
    expect(screen.getByRole('button', { name: 'Send message' })).toBeEnabled();
  });

  it('shows the error with the email fallback when there is no internet', async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new TypeError('Failed to fetch'))));
    const user = userEvent.setup();
    renderContact();
    await fillAndSend(user);
    expect(await screen.findByText(ERROR)).toBeInTheDocument();
  });

  it('shows the error when the reply is not JSON', async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({ ok: true, json: () => Promise.reject(new SyntaxError('bad')) })));
    const user = userEvent.setup();
    renderContact();
    await fillAndSend(user);
    expect(await screen.findByText(ERROR)).toBeInTheDocument();
  });
});

describe('Copy email', () => {
  const copyButton = () => screen.getByRole('button', { name: /Copy email|Copied!/ });
  const click = async () => {
    await act(async () => {
      fireEvent.click(copyButton());
    });
  };

  it('copies with the Clipboard API, says "Copied!" and resets after 2 seconds', async () => {
    vi.useFakeTimers();
    renderContact();
    await click();
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith(EMAIL);
    expect(copyButton()).toHaveTextContent('Copied!');
    expect(screen.getByText('Email copied')).toBeInTheDocument(); // screen reader announcement

    act(() => vi.advanceTimersByTime(1999));
    expect(copyButton()).toHaveTextContent('Copied!');
    act(() => vi.advanceTimersByTime(1));
    expect(copyButton()).toHaveTextContent('Copy email');
    expect(screen.queryByText('Email copied')).toBeNull();
  });

  it('restarts the 2 seconds when clicked again', async () => {
    vi.useFakeTimers();
    renderContact();
    await click();
    act(() => vi.advanceTimersByTime(1500));
    await click();
    act(() => vi.advanceTimersByTime(1500));
    expect(copyButton()).toHaveTextContent('Copied!');
    act(() => vi.advanceTimersByTime(500));
    expect(copyButton()).toHaveTextContent('Copy email');
  });

  it('falls back to a hidden textarea when the Clipboard API throws', async () => {
    navigator.clipboard.writeText.mockRejectedValueOnce(new Error('denied'));
    const appended = vi.spyOn(document.body, 'appendChild');
    renderContact();
    await click();
    expect(document.execCommand).toHaveBeenCalledWith('copy');
    const area = appended.mock.calls.map(([el]) => el).find((el) => el.tagName === 'TEXTAREA');
    expect(area.value).toBe(EMAIL);
    expect(area.isConnected).toBe(false); // cleaned up
    expect(copyButton()).toHaveTextContent('Copied!');
  });

  it('falls back when the Clipboard API is missing (older browsers, http pages)', async () => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined });
    renderContact();
    await click();
    expect(document.execCommand).toHaveBeenCalledWith('copy');
    expect(copyButton()).toHaveTextContent('Copied!');
  });

  it('stays on "Copy email" when the fallback fails or throws', async () => {
    navigator.clipboard.writeText.mockRejectedValue(new Error('denied'));
    renderContact();
    document.execCommand = vi.fn(() => false);
    await click();
    expect(copyButton()).toHaveTextContent('Copy email');

    document.execCommand = vi.fn(() => {
      throw new Error('not allowed');
    });
    await click();
    expect(copyButton()).toHaveTextContent('Copy email');
  });

  it('clears the reset timer when the section unmounts', async () => {
    vi.useFakeTimers();
    const clear = vi.spyOn(window, 'clearTimeout');
    const { unmount } = renderContact();
    await click();
    unmount();
    expect(clear).toHaveBeenCalled();
  });
});

describe('Footer', () => {
  it('"Back to top" scrolls to the top', () => {
    renderContact();
    fireEvent.click(screen.getByRole('button', { name: /Back to top/ }));
    expect(Lenis.instances[0].scrollTo).toHaveBeenCalledWith(0, expect.any(Object));
  });

  it('"Animations" toggle shows the current state and saves the choice', async () => {
    renderContact();
    const toggle = screen.getByRole('button', { name: 'Animations: on' });
    expect(toggle).toHaveAttribute('aria-pressed', 'true');

    act(() => {
      fireEvent.click(toggle);
    });
    await waitFor(() => expect(screen.getByRole('button', { name: 'Animations: off' })).toBeInTheDocument());
    expect(screen.getByRole('button', { name: 'Animations: off' })).toHaveAttribute('aria-pressed', 'false');
    expect(window.localStorage.getItem('animations')).toBe('off');

    act(() => {
      fireEvent.click(screen.getByRole('button', { name: 'Animations: off' }));
    });
    expect(window.localStorage.getItem('animations')).toBe('on');
  });
});

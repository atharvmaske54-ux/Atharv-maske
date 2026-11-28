import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Lenis from 'lenis';
import { gsap, recorded } from '../../test/gsapMock';
import { setMedia } from '../../test/media';
import { SmoothScrollProvider } from '../../context/SmoothScrollProvider';
import { markPreloaderDone } from '../../lib/preloader';
import Navbar from './Navbar';

function Page({ sections = ['top', 'about', 'work', 'contact'] }) {
  return (
    <SmoothScrollProvider>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Navbar />
      <main id="main">
        {sections.map((id) => (
          <section key={id} id={id}>
            {id}
          </section>
        ))}
        <button type="button">Something on the page</button>
      </main>
    </SmoothScrollProvider>
  );
}

const lenis = () => Lenis.instances[0];
const toggle = () => screen.getByRole('button', { name: /^(Menu|Close)$/ });
const menu = () => document.getElementById('site-menu');
const openMenu = () => act(() => fireEvent.click(toggle()));
const press = (key, options = {}) => act(() => fireEvent.keyDown(document, { key, ...options }));

afterEach(() => vi.restoreAllMocks());

describe('Navbar links', () => {
  it('scrolls to the section when a desktop link is clicked, and to the top from the brand', () => {
    render(<Page />);
    const nav = screen.getAllByRole('navigation', { name: 'Main' })[0];
    fireEvent.click(nav.querySelector('a[href="#work"]'));
    expect(lenis().scrollTo).toHaveBeenCalledWith('#work', expect.any(Object));
    fireEvent.click(screen.getByRole('link', { name: 'Atharv' }));
    expect(lenis().scrollTo).toHaveBeenCalledWith(0, expect.any(Object));
  });

  it('marks the link for the section in view with aria-current', () => {
    render(<Page />);
    const nav = screen.getAllByRole('navigation', { name: 'Main' })[0];
    const triggerFor = (id) => recorded.triggers.find((t) => t.trigger?.id === id);

    act(() => triggerFor('about').onToggle({ isActive: true }));
    expect(nav.querySelector('a[href="#about"]')).toHaveAttribute('aria-current', 'true');

    // Leaving a different section doesn't clear the current one...
    act(() => triggerFor('work').onToggle({ isActive: false }));
    expect(nav.querySelector('a[href="#about"]')).toHaveAttribute('aria-current', 'true');
    // ...leaving the current one does.
    act(() => triggerFor('about').onToggle({ isActive: false }));
    expect(nav.querySelector('[aria-current]')).toBeNull();
  });

  it('skips links whose section is missing on the page', () => {
    render(<Page sections={['top', 'about']} />);
    const watched = recorded.triggers.filter((t) => t.trigger).map((t) => t.trigger.id);
    expect(watched).toEqual(['about']);
  });
});

describe('Navbar pill (scroll behaviour)', () => {
  const header = () => document.querySelector('header');
  const pageTrigger = () => recorded.triggers.find((t) => t.start === 0);
  const scroll = (y, direction) => act(() => pageTrigger().onUpdate({ scroll: () => y, direction }));

  it('becomes a pill past the hero, hides scrolling down, shows scrolling up, and resets at the top', async () => {
    render(<Page />);
    Object.defineProperty(document.getElementById('top'), 'offsetHeight', { value: 800 });

    scroll(400, 1); // inside the hero: still the hero bar
    expect(header()).not.toHaveClass('navbar--pill');

    scroll(900, 1); // past the hero, going down
    expect(header()).toHaveClass('navbar--pill', 'navbar--hidden');

    scroll(850, -1); // going up
    expect(header()).toHaveClass('navbar--pill');
    expect(header()).not.toHaveClass('navbar--hidden');

    scroll(400, -1); // back inside the hero: stays a pill (no flicker)
    expect(header()).toHaveClass('navbar--pill');

    scroll(5, -1); // at the very top: hero bar again
    expect(header()).not.toHaveClass('navbar--pill');
    // The switch happens without a slide, then transitions come back.
    expect(header()).toHaveClass('navbar--instant');
    await waitFor(() => expect(header()).not.toHaveClass('navbar--instant'));
  });

  it('falls back to the window height when there is no hero', () => {
    vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(600);
    render(<Page sections={['about']} />);
    scroll(650, 1);
    expect(header()).toHaveClass('navbar--pill');
  });

  it('never hides while the menu is open', () => {
    render(<Page />);
    Object.defineProperty(document.getElementById('top'), 'offsetHeight', { value: 800 });
    scroll(900, 1);
    openMenu();
    expect(header()).not.toHaveClass('navbar--hidden');
  });
});

describe('Navbar entrance', () => {
  it('fades the bar in once the preloader hands over', () => {
    render(<Page />);
    const items = [...document.querySelectorAll('.navbar__inner > *')];
    expect(gsap.set).toHaveBeenCalledWith(items, { opacity: 0, y: 14 });
    act(() => markPreloaderDone());
    expect(gsap.to).toHaveBeenCalledWith(items, expect.objectContaining({ opacity: 1, y: 0 }));
  });
});

describe('Mobile menu', () => {
  it('has aria-controls and toggles aria-expanded and the button text', () => {
    render(<Page />);
    expect(toggle()).toHaveAttribute('aria-controls', 'site-menu');
    expect(toggle()).toHaveAttribute('aria-expanded', 'false');
    expect(menu()).not.toBeVisible();

    openMenu();
    expect(toggle()).toHaveAttribute('aria-expanded', 'true');
    expect(toggle()).toHaveTextContent('Close');
    expect(menu()).toBeVisible();
    expect(screen.getByRole('dialog', { name: 'Site menu' })).toBeInTheDocument();

    act(() => fireEvent.click(toggle()));
    expect(toggle()).toHaveAttribute('aria-expanded', 'false');
    expect(toggle()).toHaveTextContent('Menu');
    expect(menu()).not.toBeVisible();
  });

  it('stops scrolling and makes the page inert while open, and undoes both on close', () => {
    render(<Page />);
    expect(lenis().stop).not.toHaveBeenCalled();
    openMenu();
    expect(lenis().stop).toHaveBeenCalledTimes(1);
    expect(document.getElementById('main').inert).toBe(true);
    expect(document.querySelector('.skip-link').inert).toBe(true);

    press('Escape');
    expect(lenis().start).toHaveBeenCalled();
    expect(document.getElementById('main').inert).toBe(false);
  });

  it('does not start scrolling on first load (the preloader may have stopped it)', () => {
    render(<Page />);
    expect(lenis().start).not.toHaveBeenCalled();
  });

  it('moves focus into the menu on open and back to the Menu button on close', () => {
    render(<Page />);
    openMenu();
    expect(screen.getByRole('dialog').querySelector('a')).toHaveFocus();
    press('Escape');
    expect(toggle()).toHaveFocus();
    expect(toggle()).toHaveAttribute('aria-expanded', 'false');
  });

  it('closes and smooth-scrolls when a menu link is tapped', () => {
    render(<Page />);
    openMenu();
    const link = screen.getByRole('dialog').querySelector('a[href="#about"]');
    act(() => fireEvent.click(link));
    expect(toggle()).toHaveAttribute('aria-expanded', 'false');
    expect(lenis().start).toHaveBeenCalled();
    expect(lenis().scrollTo).toHaveBeenCalledWith('#about', expect.any(Object));
  });

  describe('focus trap', () => {
    const focusables = () => [toggle(), ...menu().querySelectorAll('a[href], button:not([disabled])')];

    it('wraps Tab from the last item to the Menu button', () => {
      render(<Page />);
      openMenu();
      const list = focusables();
      list.at(-1).focus();
      press('Tab');
      expect(list[0]).toHaveFocus();
    });

    it('wraps Shift+Tab from the Menu button to the last item', () => {
      render(<Page />);
      openMenu();
      const list = focusables();
      list[0].focus();
      press('Tab', { shiftKey: true });
      expect(list.at(-1)).toHaveFocus();
    });

    it('pulls focus back in if it escaped the menu', () => {
      render(<Page />);
      openMenu();
      screen.getByRole('button', { name: 'Something on the page' }).focus();
      press('Tab');
      expect(toggle()).toHaveFocus();
    });

    it('lets Tab move normally between items in the middle', () => {
      render(<Page />);
      openMenu();
      const list = focusables();
      list[1].focus();
      const event = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
      document.dispatchEvent(event);
      expect(event.defaultPrevented).toBe(false); // browser handles it
      const shift = new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true, cancelable: true });
      document.dispatchEvent(shift);
      expect(shift.defaultPrevented).toBe(false);
    });

    it('ignores other keys', () => {
      render(<Page />);
      openMenu();
      press('a');
      expect(toggle()).toHaveAttribute('aria-expanded', 'true');
    });

    it('stops trapping once the menu is closed', () => {
      render(<Page />);
      openMenu();
      press('Escape');
      const outside = screen.getByRole('button', { name: 'Something on the page' });
      outside.focus();
      press('Tab');
      expect(outside).toHaveFocus();
    });
  });

  it('closes when the screen grows past the mobile breakpoint', () => {
    setMedia({ mobile: true });
    render(<Page />);
    openMenu();
    act(() => setMedia({ mobile: false }));
    expect(toggle()).toHaveAttribute('aria-expanded', 'false');
  });

  it('stays open if the screen changes but is still in the mobile layout', () => {
    render(<Page />);
    openMenu();
    act(() => setMedia({ mobile: true })); // a change event that still matches the phone layout
    expect(toggle()).toHaveAttribute('aria-expanded', 'true');
  });

  it('opens and closes instantly for reduced motion (no slide)', () => {
    setMedia({ reduce: true });
    render(<Page />);
    openMenu();
    expect(menu()).toBeVisible();
    expect(gsap.timeline).not.toHaveBeenCalled();
    press('Escape');
    expect(menu()).not.toBeVisible();
    expect(gsap.to).not.toHaveBeenCalledWith(menu(), expect.anything());
  });

  it('slides in with motion allowed', () => {
    render(<Page />);
    openMenu();
    expect(gsap.timeline).toHaveBeenCalled();
    const tl = recorded.timelines.at(-1);
    expect(tl.steps[0].args[0]).toBe(menu());
  });

  it('cleans up the page if unmounted while open', () => {
    const { unmount } = render(<Page />);
    openMenu();
    const main = document.getElementById('main');
    unmount();
    expect(main.inert).toBe(false);
  });
});

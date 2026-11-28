import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { gsap } from '../../lib/gsap';
import { setMedia } from '../../test/media';
import ResumeButton from './ResumeButton';

const getButton = () => screen.getByRole('link', { name: "Download Atharv Maske's resume (PDF)" });

describe('ResumeButton', () => {
  it('links to the PDF, saves it with a clean name and has a clear label', () => {
    render(<ResumeButton />);
    const link = getButton();
    expect(link).toHaveAttribute('href', '/Atharv-Maske-Resume.pdf');
    expect(link).toHaveAttribute('download', 'Atharv-Maske-Resume.pdf');
    expect(link).toHaveTextContent('Download resume');
  });

  it('adds extra class names', () => {
    render(<ResumeButton className="about__resume" />);
    expect(getButton()).toHaveClass('resume-button', 'about__resume');
  });

  it('bounces the arrow on click when motion is allowed', () => {
    render(<ResumeButton />);
    const stopNavigation = (event) => event.preventDefault(); // jsdom can't download
    document.addEventListener('click', stopNavigation);
    fireEvent.click(getButton());
    document.removeEventListener('click', stopNavigation);
    expect(gsap.fromTo).toHaveBeenCalledWith(
      '.resume-button__arrow',
      { y: 0 },
      expect.objectContaining({ yoyo: true }),
    );
  });

  it('does not bounce for reduced motion, but the download still works', () => {
    setMedia({ reduce: true });
    render(<ResumeButton />);
    // Record whether our code blocked the download, then stop jsdom from
    // trying to navigate (it can't, and would log a notice).
    let blocked = null;
    const stopNavigation = (event) => {
      blocked = event.defaultPrevented;
      event.preventDefault();
    };
    document.addEventListener('click', stopNavigation);
    fireEvent.click(getButton());
    document.removeEventListener('click', stopNavigation);
    expect(blocked).toBe(false); // default action (the download) not prevented
    expect(gsap.fromTo).not.toHaveBeenCalled();
  });
});

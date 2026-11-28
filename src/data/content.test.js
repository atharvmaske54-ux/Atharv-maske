import { render } from '@testing-library/react';
import { createElement } from 'react';
import { describe, expect, it } from 'vitest';
import { setMedia } from '../test/media';
import {
  contact,
  contactSection,
  navLinks,
  profile,
  projects,
  resumeButton,
  skills,
} from './content';

const isHttpsUrl = (value) => {
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
};

describe('content.js: projects', () => {
  it('has at least one project', () => {
    expect(projects.length).toBeGreaterThan(0);
  });

  it.each(projects.map((p) => [p.id, p]))('%s has every required field', (_id, project) => {
    expect(project.id).toMatch(/^[a-z0-9-]+$/);
    expect(project.title).toEqual(expect.any(String));
    expect(project.title.trim()).not.toBe('');
    expect(project.description.trim()).not.toBe('');
    expect(Array.isArray(project.tech)).toBe(true);
    expect(project.tech.length).toBeGreaterThan(0);
    expect(Array.isArray(project.links)).toBe(true);
    expect(project.links.length).toBeGreaterThan(0);
  });

  it('uses unique ids', () => {
    const ids = projects.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('has every link url either null or a valid https URL', () => {
    const bad = projects.flatMap((p) =>
      p.links
        .filter((link) => !(link.url === null || isHttpsUrl(link.url)))
        .map((link) => `${p.id}: ${link.label} -> ${link.url}`),
    );
    expect(bad).toEqual([]);
  });

  it('gives every link a label', () => {
    projects.forEach((p) => p.links.forEach((link) => expect(link.label.trim()).not.toBe('')));
  });

  it('gives every project image a src and alt text', () => {
    projects
      .filter((p) => p.image)
      .forEach((p) => {
        expect(p.image.src, p.id).toBeTruthy();
        expect(p.image.alt.trim(), p.id).not.toBe('');
      });
  });
});

describe('content.js: contact and labels', () => {
  it('has valid contact links and a Web3Forms key', () => {
    expect(contact.email).toMatch(/^[^@\s]+@[^@\s]+\.[^@\s]+$/);
    expect(isHttpsUrl(contact.linkedin)).toBe(true);
    expect(isHttpsUrl(contact.github)).toBe(true);
    expect(contact.web3formsKey).toMatch(/^[0-9a-f-]{36}$/);
    expect(contact.resume).toMatch(/^\/.+\.pdf$/);
    expect(resumeButton.fileName).toMatch(/\.pdf$/);
  });

  it('builds the form subject and error text from the data', () => {
    expect(contactSection.form.subject('Ana')).toBe('New portfolio enquiry from Ana');
    expect(contactSection.form.error).toContain(contact.email);
  });

  it('has a profile name', () => {
    expect(profile.name.trim()).not.toBe('');
  });
});

describe('content.js: skills and navigation', () => {
  it('has non-empty skills and navLinks', () => {
    expect(skills.length).toBeGreaterThan(0);
    skills.forEach((s) => expect(s.trim()).not.toBe(''));
    expect(navLinks.length).toBeGreaterThan(0);
  });

  it('points every navLink at a section that really exists on the page', async () => {
    // Render the real page (animations off keeps jsdom away from canvas work).
    setMedia({ reduce: true });
    const { default: App } = await import('../App');
    render(createElement(App));
    navLinks.forEach(({ href }) => {
      expect(href).toMatch(/^#[\w-]+$/);
      expect(document.querySelector(`section${href}`), href).not.toBeNull();
    });
  }, 30000); // renders the whole page, slow the first time
});

import '@angular/compiler';
import { describe, it, expect } from 'vitest';
import { Client } from './client';

describe('Client Component', () => {
  it('should initialize with all 8 authentic client portals from dfs.nic.in', () => {
    const component = new Client();
    expect(component.clients.length).toBe(8);

    const clientUrls = component.clients.map((c) => c.url);
    expect(clientUrls).toContain('https://data.gov.in');
    expect(clientUrls).toContain('http://goidirectory.nic.in/index.php');
    expect(clientUrls).toContain('https://www.incredibleindia.org');
    expect(clientUrls).toContain('https://www.india.gov.in/');
    expect(clientUrls).toContain('http://www.makeinindia.com');
    expect(clientUrls).toContain('https://www.mygov.in/');
    expect(clientUrls).toContain('https://pmnrf.gov.in/');
    expect(clientUrls).toContain('http://www.digitalindia.gov.in/');
  });

  it('should have authentic image paths from images/footer/', () => {
    const component = new Client();
    const images = component.clients.map((c) => c.image);
    expect(images).toContain('images/footer/data-gov.png');
    expect(images).toContain('images/footer/GoI-directory.png');
    expect(images).toContain('images/footer/incredible-india.png');
    expect(images).toContain('images/footer/india-gov.png');
    expect(images).toContain('images/footer/makeinindia.png');
    expect(images).toContain('images/footer/mygov.png');
    expect(images).toContain('images/footer/pmnrf.png');
    expect(images).toContain('images/footer/pvmewoke.png');
  });
});

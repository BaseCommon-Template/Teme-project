import { TestBed } from '@angular/core/testing';
import { PressRelease } from './press-release';

describe('PressRelease', () => {
  let service: PressRelease;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PressRelease);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

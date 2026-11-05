import { TestBed } from '@angular/core/testing';
import { MediaMangement } from './media-mangement';

describe('MediaMangement', () => {
  let service: MediaMangement;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MediaMangement);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

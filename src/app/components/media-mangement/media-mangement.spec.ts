import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MediaMangement } from './media-mangement';

describe('MediaMangement', () => {
  let component: MediaMangement;
  let fixture: ComponentFixture<MediaMangement>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MediaMangement],
    }).compileComponents();

    fixture = TestBed.createComponent(MediaMangement);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

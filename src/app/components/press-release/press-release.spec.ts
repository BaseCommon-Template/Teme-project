import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PressReleaseComponent } from './press-release';

describe('PressReleaseComponent', () => {
  let component: PressReleaseComponent;
  let fixture: ComponentFixture<PressReleaseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PressReleaseComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PressReleaseComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

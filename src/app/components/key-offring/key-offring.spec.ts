import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { KeyOffring } from './key-offring';

describe('KeyOffring', () => {
  let component: KeyOffring;
  let fixture: ComponentFixture<KeyOffring>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [KeyOffring],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(KeyOffring);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PassUpdated } from './pass-updated';

describe('PassUpdated', () => {
  let component: PassUpdated;
  let fixture: ComponentFixture<PassUpdated>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PassUpdated],
    }).compileComponents();

    fixture = TestBed.createComponent(PassUpdated);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

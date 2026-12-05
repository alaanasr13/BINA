import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CalculationTrace } from './calculation-trace';

describe('CalculationTrace', () => {
  let component: CalculationTrace;
  let fixture: ComponentFixture<CalculationTrace>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CalculationTrace],
    }).compileComponents();

    fixture = TestBed.createComponent(CalculationTrace);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

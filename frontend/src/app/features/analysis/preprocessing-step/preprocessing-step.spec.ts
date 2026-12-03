import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PreprocessingStep } from './preprocessing-step';

describe('PreprocessingStep', () => {
  let component: PreprocessingStep;
  let fixture: ComponentFixture<PreprocessingStep>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PreprocessingStep],
    }).compileComponents();

    fixture = TestBed.createComponent(PreprocessingStep);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IndividualPlans } from './individual-plans';

describe('IndividualPlans', () => {
  let component: IndividualPlans;
  let fixture: ComponentFixture<IndividualPlans>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IndividualPlans],
    }).compileComponents();

    fixture = TestBed.createComponent(IndividualPlans);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

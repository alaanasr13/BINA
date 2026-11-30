import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BillingToggle } from './billing-toggle';

describe('BillingToggle', () => {
  let component: BillingToggle;
  let fixture: ComponentFixture<BillingToggle>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BillingToggle],
    }).compileComponents();

    fixture = TestBed.createComponent(BillingToggle);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CheckoutSingle } from './checkout-single';

describe('CheckoutSingle', () => {
  let component: CheckoutSingle;
  let fixture: ComponentFixture<CheckoutSingle>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CheckoutSingle],
    }).compileComponents();

    fixture = TestBed.createComponent(CheckoutSingle);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

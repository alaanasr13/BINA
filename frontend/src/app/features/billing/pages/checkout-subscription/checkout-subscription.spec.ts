import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CheckoutSubscription } from './checkout-subscription';

describe('CheckoutSubscription', () => {
  let component: CheckoutSubscription;
  let fixture: ComponentFixture<CheckoutSubscription>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CheckoutSubscription],
    }).compileComponents();

    fixture = TestBed.createComponent(CheckoutSubscription);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReviewValidationPage } from './review-validation-page';

describe('ReviewValidationPage', () => {
  let component: ReviewValidationPage;
  let fixture: ComponentFixture<ReviewValidationPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReviewValidationPage],
    }).compileComponents();

    fixture = TestBed.createComponent(ReviewValidationPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

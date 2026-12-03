import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PreprocessingCard } from './preprocessing-card';

describe('PreprocessingCard', () => {
  let component: PreprocessingCard;
  let fixture: ComponentFixture<PreprocessingCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PreprocessingCard],
    }).compileComponents();

    fixture = TestBed.createComponent(PreprocessingCard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

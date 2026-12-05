import { ComponentFixture, TestBed } from '@angular/core/testing';
import { QuantitiesCard } from './quantities-card';

describe('QuantitiesCard', () => {
  let component: QuantitiesCard;
  let fixture: ComponentFixture<QuantitiesCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QuantitiesCard],
    }).compileComponents();

    fixture = TestBed.createComponent(QuantitiesCard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

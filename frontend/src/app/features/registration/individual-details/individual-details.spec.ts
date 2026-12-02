import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IndividualDetails } from './individual-details';

describe('IndividualDetails', () => {
  let component: IndividualDetails;
  let fixture: ComponentFixture<IndividualDetails>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IndividualDetails],
    }).compileComponents();

    fixture = TestBed.createComponent(IndividualDetails);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

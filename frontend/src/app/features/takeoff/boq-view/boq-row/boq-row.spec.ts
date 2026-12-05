import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BoqRow } from './boq-row';

describe('BoqRow', () => {
  let component: BoqRow;
  let fixture: ComponentFixture<BoqRow>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BoqRow],
    }).compileComponents();

    fixture = TestBed.createComponent(BoqRow);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

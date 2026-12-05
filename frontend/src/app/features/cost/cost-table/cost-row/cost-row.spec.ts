import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CostRow } from './cost-row';

describe('CostRow', () => {
  let component: CostRow;
  let fixture: ComponentFixture<CostRow>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CostRow],
    }).compileComponents();

    fixture = TestBed.createComponent(CostRow);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

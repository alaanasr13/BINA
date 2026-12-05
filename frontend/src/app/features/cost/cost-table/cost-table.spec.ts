import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CostTable } from './cost-table';

describe('CostTable', () => {
  let component: CostTable;
  let fixture: ComponentFixture<CostTable>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CostTable],
    }).compileComponents();

    fixture = TestBed.createComponent(CostTable);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

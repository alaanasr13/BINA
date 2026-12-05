import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CostPage } from './cost-page';

describe('CostPage', () => {
  let component: CostPage;
  let fixture: ComponentFixture<CostPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CostPage],
    }).compileComponents();

    fixture = TestBed.createComponent(CostPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

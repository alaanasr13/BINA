import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OptimizationPage } from './optimization-page';

describe('OptimizationPage', () => {
  let component: OptimizationPage;
  let fixture: ComponentFixture<OptimizationPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OptimizationPage],
    }).compileComponents();

    fixture = TestBed.createComponent(OptimizationPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

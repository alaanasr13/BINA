import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BoqView } from './boq-view';

describe('BoqView', () => {
  let component: BoqView;
  let fixture: ComponentFixture<BoqView>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BoqView],
    }).compileComponents();

    fixture = TestBed.createComponent(BoqView);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

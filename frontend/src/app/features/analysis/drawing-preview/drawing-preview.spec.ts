import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DrawingPreview } from './drawing-preview';

describe('DrawingPreview', () => {
  let component: DrawingPreview;
  let fixture: ComponentFixture<DrawingPreview>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DrawingPreview],
    }).compileComponents();

    fixture = TestBed.createComponent(DrawingPreview);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

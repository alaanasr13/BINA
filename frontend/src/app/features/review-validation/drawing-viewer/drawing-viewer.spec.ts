import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DrawingViewer } from './drawing-viewer';

describe('DrawingViewer', () => {
  let component: DrawingViewer;
  let fixture: ComponentFixture<DrawingViewer>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DrawingViewer],
    }).compileComponents();

    fixture = TestBed.createComponent(DrawingViewer);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

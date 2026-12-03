import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AiQuestionsPanel } from './ai-questions-panel';

describe('AiQuestionsPanel', () => {
  let component: AiQuestionsPanel;
  let fixture: ComponentFixture<AiQuestionsPanel>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AiQuestionsPanel],
    }).compileComponents();

    fixture = TestBed.createComponent(AiQuestionsPanel);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

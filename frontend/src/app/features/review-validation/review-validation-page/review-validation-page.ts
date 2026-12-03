import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { MOCK_ROOM_DETAIL } from '../../shared/data/mock-room-detail';
import { AiQuestionsPanel } from '../ai-questions-panel/ai-questions-panel';
import { DrawingViewer } from '../drawing-viewer/drawing-viewer';

@Component({
  imports: [DrawingViewer, AiQuestionsPanel],
  selector: 'app-review-validation-page',
  styleUrl: './review-validation-page.scss',
  templateUrl: './review-validation-page.html',
})
export class ReviewValidationPage {
  private router = inject(Router);

  room = MOCK_ROOM_DETAIL;

  goToTakeoff(): void {
    this.router.navigate(['/project', 'takeoff']);
  }
}
import { Component, HostListener, input, output } from '@angular/core';
import { RoomDetail } from '../../shared/data/mock-room-detail';

@Component({
  selector: 'app-room-detail-dialog',
  styleUrl: './room-detail-dialog.scss',
  templateUrl: './room-detail-dialog.html',
})
export class RoomDetailDialog {
  room = input.required<RoomDetail>();
  closed = output<void>();
  edit = output<void>();

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closed.emit();
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.closed.emit();
    }
  }
}
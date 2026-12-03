import {
  Component,
  ElementRef,
  HostListener,
  computed,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { RoomDetail } from '../../shared/data/mock-room-detail';
import { RoomDetailDialog } from '../room-detail-dialog/room-detail-dialog';

type ViewerTab = 'original' | 'ai';

const ZOOM_LEVELS = [50, 75, 100, 125, 150, 200];

@Component({
  imports: [RoomDetailDialog],
  selector: 'app-drawing-viewer',
  styleUrl: './drawing-viewer.scss',
  templateUrl: './drawing-viewer.html',
})
export class DrawingViewer {
  originalSrc = input.required<string>();
  analysisSrc = input.required<string>();
  room = input.required<RoomDetail>();

  activeTab = signal<ViewerTab>('ai');
  expanded = signal(false);

  zoomLevels = ZOOM_LEVELS;
  zoom = signal(100);
  zoomMenuOpen = signal(false);

  canZoomIn = computed(() => this.zoom() < ZOOM_LEVELS[ZOOM_LEVELS.length - 1]);
  canZoomOut = computed(() => this.zoom() > ZOOM_LEVELS[0]);

  private zoomBox = viewChild<ElementRef<HTMLElement>>('zoomBox');

  toggleZoomMenu(): void {
    this.zoomMenuOpen.update((open) => !open);
  }

  setZoom(level: number): void {
    this.zoom.set(level);
    this.zoomMenuOpen.set(false);
  }

  zoomIn(): void {
    const next = ZOOM_LEVELS.find((level) => level > this.zoom());
    if (next) this.setZoom(next);
  }

  zoomOut(): void {
    const prev = [...ZOOM_LEVELS].reverse().find((level) => level < this.zoom());
    if (prev) this.setZoom(prev);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.zoomMenuOpen()) return;

    const box = this.zoomBox()?.nativeElement;
    if (box && !box.contains(event.target as Node)) {
      this.zoomMenuOpen.set(false);
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.zoomMenuOpen.set(false);
  }
}
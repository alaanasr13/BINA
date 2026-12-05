import { Component, output } from '@angular/core';

@Component({
  selector: 'app-takeoff-header',
  styleUrl: './takeoff-header.scss',
  templateUrl: './takeoff-header.html',
})
export class TakeoffHeader {
  exportClick = output<void>();
  costClick = output<void>();
}
// tile-waste-view.ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-tile-waste-view',
  standalone: true,
  templateUrl: './tile-waste-view.html',
  styleUrl: './tile-waste-view.scss',
})
export class TileWasteView {
  selected = 'offset';
}
import { Component, model } from '@angular/core';

export type TakeoffView = 'boq' | 'element' | 'material';

@Component({
  selector: 'app-view-switcher',
  styleUrl: './view-switcher.scss',
  templateUrl: './view-switcher.html',
})
export class ViewSwitcher {
  activeView = model<TakeoffView>('boq');
}
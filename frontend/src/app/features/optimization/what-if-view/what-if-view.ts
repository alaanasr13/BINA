import { Component, Input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { MaterialOption, OptionCard } from '../option-card/option-card';

export interface WhatIfData {
  options: MaterialOption[];
  recommendation: string;
}

@Component({
  selector: 'app-what-if-view',
  standalone: true,
  imports: [OptionCard, DecimalPipe],
  templateUrl: './what-if-view.html',
  styleUrl: './what-if-view.scss',
})
export class WhatIfView {
  @Input({ required: true }) data!: WhatIfData;

  selected = 1;

  get current(): MaterialOption {
    return this.data.options[0];
  }

  get chosen(): MaterialOption {
    return this.data.options[this.selected];
  }

  change(before: number, after: number): number {
    return Math.round(((after - before) / before) * 1000) / 10;
  }

  label(before: number, after: number): string {
    const value = this.change(before, after);
    return (value > 0 ? '+' : '') + value.toFixed(1) + '%';
  }
}
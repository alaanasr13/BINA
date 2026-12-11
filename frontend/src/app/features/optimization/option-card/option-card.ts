import { Component, EventEmitter, Input, Output } from '@angular/core';
import { DecimalPipe } from '@angular/common';

export interface MaterialOption {
  badge?: string;
  highlight?: boolean;
  name: string;
  color: string;
  quantity: number;
  unit: string;
  cost: number;
  waste: number;
  carbon: number;
}

@Component({
  selector: 'app-option-card',
  standalone: true,
  imports: [DecimalPipe],
  templateUrl: './option-card.html',
  styleUrl: './option-card.scss',
})
export class OptionCard {
  @Input({ required: true }) option!: MaterialOption;
  @Input() selected = false;
  @Output() choose = new EventEmitter<void>();
}
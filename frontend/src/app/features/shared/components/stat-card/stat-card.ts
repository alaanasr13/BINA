import { Component, input } from '@angular/core';

export type StatCardVariant = 'default' | 'outlined' | 'green';

@Component({
  selector: 'app-stat-card',
  styleUrl: './stat-card.scss',
  templateUrl: './stat-card.html',
})
export class StatCard {
  icon = input.required<string>();
  label = input.required<string>();
  value = input.required<string>();
  caption = input('');
  variant = input<StatCardVariant>('default');
}
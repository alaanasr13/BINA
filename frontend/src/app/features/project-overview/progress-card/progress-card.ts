import { Component, computed, input } from '@angular/core';
import { PROJECT_STEPS, ProjectDetails } from '../../shared/data/mock-project-data';

type StepState = 'done' | 'current' | 'pending';

interface OverviewStat {
  label: string;
  value: string;
  unit: string;
  caption: string;
  available: boolean;
}

const format = (value: number, digits = 0): string =>
  value.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });

@Component({
  selector: 'app-progress-card',
  styleUrl: './progress-card.scss',
  templateUrl: './progress-card.html',
})
export class ProgressCard {
  project = input.required<ProjectDetails>();

  // الخطوات قبل الحالية = مكتملة، والحالية، وبعدها لسه
  steps = computed(() => {
    const current = this.project().currentStep;

    return PROJECT_STEPS.map((step, index) => {
      const number = index + 1;
      const state: StepState =
        number < current ? 'done' : number === current ? 'current' : 'pending';

      return { ...step, number, state };
    });
  });

  // كل رقم بيظهر بس بعد الخطوة اللي بتحسبه
  stats = computed<OverviewStat[]>(() => {
    const project = this.project();
    const step = project.currentStep;

    return [
      {
        label: 'Total quantity',
        value: format(project.quantityItems),
        unit: 'items',
        caption: `Across ${project.materialTypes} material types`,
        available: step >= 4,
      },
      {
        label: 'Estimated cost',
        value: format(project.cost),
        unit: 'EGP',
        caption: 'Before optimization',
        available: step >= 6,
      },
      {
        label: 'Embodied carbon',
        value: format(project.carbon, 1),
        unit: 'tCO₂e',
        caption: 'Available after Cost',
        available: step >= 6,
      },
      {
        label: 'Waste',
        value: format(project.waste, 1),
        unit: '%',
        caption: 'Available after Tracking',
        available: step >= 9,
      },
    ];
  });
}
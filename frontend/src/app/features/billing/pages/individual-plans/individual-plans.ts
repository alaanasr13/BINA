
import { Component } from '@angular/core';
import { Router } from '@angular/router';

import { PageHeader } from '../../shared/components/page-header/page-header';
import {
  BillingToggle,
  BillingCycle,
} from '../../shared/components/billing-toggle/billing-toggle';
import { PlanCard } from '../../shared/components/plan-card/plan-card';

// Available individual plan IDs
type IndividualPlanId = 'starter' | 'professional' | 'single-project';

@Component({
  selector: 'app-individual-plans',
  standalone: true,
  imports: [PageHeader, BillingToggle, PlanCard],
  templateUrl: './individual-plans.html',
  styleUrl: './individual-plans.scss',
})
export class IndividualPlans {

  constructor(private router: Router) {}

  // Billing Cycle
  billingCycle: BillingCycle = 'monthly';

  setBillingCycle(cycle: BillingCycle): void {
    this.billingCycle = cycle;

    if (cycle === 'annual') {
      this.router.navigate(['/organization-plans']);
    }
  }

  // Starter Plan Features
  starterFeatures: string[] = [
    'Single user',
    'Limited active projects',
    'AI-assisted takeoff',
    'Cost estimation',
    'Basic material analysis',
  ];

  // Professional Plan Features
  professionalFeatures: string[] = [
    'Single user',
    'More active projects',
    'Advanced takeoff',
    'Material optimization',
    'Advanced reports',
    'Project tracking',
  ];

  // Single Project Plan Features
  singleProjectFeatures: string[] = [
    'One project',
    'Takeoff and cost estimation',
    'Report export',
    'Usage limits apply',
  ];

  // Selected Plan
  selectedPlanId: IndividualPlanId | null = null;

  // Handles Plan Selection and Navigation
  selectPlan(planId: IndividualPlanId): void {

    this.selectedPlanId = planId;

    // Single project has a separate checkout page
    if (planId === 'single-project') {

      this.router.navigate(['/checkout-single'], {
        state: {
          planId: planId,
        },
      });

      return;
    }

    // Subscription plans share the subscription checkout page
    this.router.navigate(['/checkout-subscription'], {
      state: {
        planId: planId,
        billingCycle: this.billingCycle,
      },
    });
  }
}

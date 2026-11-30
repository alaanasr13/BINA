import { Component } from '@angular/core';
import { Router } from '@angular/router';

// Shared Components
import { PageHeader } from '../../shared/components/page-header/page-header';
import {
  BillingToggle,
  BillingCycle
} from '../../shared/components/billing-toggle/billing-toggle';
import { PlanCard } from '../../shared/components/plan-card/plan-card';


// Plan Data Structure
interface Plan {
  id: string;
  name: string;
  description: string;
  price: string;
  period?: string;
  features: string[];
  buttonText: string;
}


@Component({
  selector: 'app-organization-plans',
  standalone: true,

  imports: [
    PageHeader,
    BillingToggle,
    PlanCard
  ],

  templateUrl: './organization-plans.html',
  styleUrl: './organization-plans.scss',
})
export class OrganizationPlans {

  constructor(private router: Router) {}


  // =========================================
  // 1. Billing Cycle
  // =========================================

  billingCycle: BillingCycle = 'annual';

  setBillingCycle(cycle: BillingCycle): void {

    this.billingCycle = cycle;

    // Navigate to Individual Plans when Monthly is selected
    if (cycle === 'monthly') {
      this.router.navigate(['/individual-plans']);
    }

  }


  // =========================================
  // 2. Organization Plans Data
  // =========================================

  plans: Plan[] = [

    {
      id: 'team',
      name: 'Team',
      description: 'For small organizations. Any number of users.',
      price: 'EGP 000',
      period: '/ user / year',

      features: [
        'Multiple users',
        'Shared projects',
        'Assign engineers',
        'Role management',
        'Material tracking',
        'Shared reports',
      ],

      buttonText: 'Choose Team',
    },

    {
      id: 'enterprise',
      name: 'Enterprise',
      description: 'For large organizations with custom needs.',
      price: 'Custom',

      features: [
        'Custom number of users',
        'Advanced team management',
        'Advanced reporting',
        'Custom permissions',
        'Dedicated support',
        'Integrations where available',
      ],

      buttonText: 'Contact sales',
    },

  ];


  // =========================================
  // 3. Selected Plan
  // =========================================

  selectedPlanId: string | null = null;

  selectPlan(planId: string): void {
    this.selectedPlanId = planId;
  }

}
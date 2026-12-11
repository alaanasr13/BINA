
import { Routes } from '@angular/router';
import { DashboardLayoutComponent } from './layouts/dashboard-layout/dashboard-layout.component';
import { Dashboard } from './features/dashboard/dashboard';
import { Tracker } from './features/tracker/tracker';
import { IndividualPlans } from './features/billing/pages/individual-plans/individual-plans';
import { OrganizationPlans } from './features/billing/pages/organization-plans/organization-plans';
import { EnterpriseContact } from './features/billing/pages/enterprise-contact/enterprise-contact';
import { CheckoutSubscription } from './features/billing/pages/checkout-subscription/checkout-subscription';
import { CheckoutSingle } from './features/billing/pages/checkout-single/checkout-single';
import { PaymentProcessing } from './features/billing/pages/payment-processing/payment-processing';
import { PaymentSuccess } from './features/billing/pages/payment-success/payment-success';
import { PaymentFailed } from './features/billing/pages/payment-failed/payment-failed';
import { ProjectLayout } from './layouts/project-layout/project-layout';
import { UploadDrawings } from './features/upload-drawings/upload-drawings';
import { AnalysisPage } from './features/analysis/analysis-page/analysis-page';
import { ReviewValidationPage } from './features/review-validation/review-validation-page/review-validation-page';
import { TakeoffPage } from './features/takeoff/takeoff-page/takeoff-page';
import { CostPage } from './features/cost/cost-page/cost-page';
import { OptimizationPage } from './features/optimization/optimization-page/optimization-page';
import { ReportPage } from './features/report/report-page/report-page';
import { TrackingPage } from './features/tracking/tracking-page/tracking-page';
import { ProjectOverviewPage } from './features/project-overview/project-overview-page/project-overview-page'
// Auth Components

import { Workspace } from './workspace/workspace';
import { Projects } from './features/projects/projects';
import { NewProject } from './features/new-project/new-project';
import { Settings } from './features/settings/settings';
import { HelpSupport } from './features/help-support/help-support';
export const routes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full',
  },

  {
    path: '',
    component: DashboardLayoutComponent,
    children: [
      {
        path: 'dashboard',
        component: Dashboard,
      },
      {
        path: 'tracker',
        component: Tracker,
      },
      {
        path: 'projects/new',
        component: NewProject,
      },
      {
        path: 'projects',
        component: Projects,
      },
      {
        path: 'settings',
        component: Settings,
      },
      {
        path: 'help-support',
        component: HelpSupport,
      },

      { path: 'projects/:id', component: ProjectOverviewPage },
    ],
  },
  {
    path: 'project',
    component: ProjectLayout,
    children: [
      { path: '', redirectTo: 'upload', pathMatch: 'full' },
      { path: 'upload', component: UploadDrawings },
      { path: 'analysis', component: AnalysisPage },
      { path: 'review-validation', component: ReviewValidationPage },
      { path: 'takeoff', component: TakeoffPage },
      { path: 'cost', component: CostPage },
      { path: 'optimization', component: OptimizationPage },
      { path: 'report', component: ReportPage, data: { hideSidebar: true, backTo: 'optimization' } },
      { path: 'tracking', component: TrackingPage, data: { hideSidebar: true, backTo: 'report' } },
    ],
  },

  

  {
    path: 'workspace',
    component: Workspace,
  },

  {
    path: 'individual-plans',
    component: IndividualPlans,
  },

  {
    path: 'organization-plans',
    component: OrganizationPlans,
  },

  {
    path: 'enterprise-contact',
    component: EnterpriseContact,
  },

  {
    path: 'checkout-subscription',
    component: CheckoutSubscription,
  },

  {
    path: 'checkout-single',
    component: CheckoutSingle,
  },

  {
    path: 'payment-processing',
    component: PaymentProcessing,
  },

  {
    path: 'payment-success',
    component: PaymentSuccess,
  },

  {
    path: 'payment-failed',
    component: PaymentFailed,
  },
];





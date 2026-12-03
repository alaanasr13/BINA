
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
import { Takeoff } from './features/takeoff/takeoff';
import { Cost } from './features/cost/cost';
import { Optimization } from './features/optimization/optimization';
import { Report } from './features/report/report';
import { Tracking } from './features/tracking/tracking';
// Auth Components
import { Login } from './auth/login/login';
import { CreateAccount } from './auth/create-account/create-account';
import { ChangeEmail } from './auth/change-email/change-email';
import { ForgetPassword } from './auth/forget-password/forget-password';
import { NewPassword } from './auth/new-password/new-password';
import { PassUpdated } from './auth/pass-updated/pass-updated';
import { Redirect } from './auth/redirect/redirect';
import { VerfiedSuccess } from './auth/verfied-success/verfied-success';
import { VerifyEmail } from './auth/verify-email/verify-email';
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
      { path: 'takeoff', component: Takeoff },
      { path: 'cost', component: Cost },
      { path: 'optimization', component: Optimization },
      { path: 'report', component: Report },
      { path: 'tracking', component: Tracking },
    ],
  },

  {
    path: 'login',
    component: Login,
  },
  {
    path: 'create-account',
    component: CreateAccount,
  },
  {
    path: 'change-email',
    component: ChangeEmail,
  },
  {
    path: 'forget-password',
    component: ForgetPassword,
  },
  {
    path: 'new-password',
    component: NewPassword,
  },
  {
    path: 'pass-updated',
    component: PassUpdated,
  },
  {
    path: 'redirect',
    component: Redirect,
  },
  {
    path: 'verfied-success',
    component: VerfiedSuccess,
  },
  {
    path: 'verify-email',
    component: VerifyEmail,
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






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
import { ChoosePath } from './features/registration/choose-path/choose-path';
import { IndividualDetails } from './features/registration/individual-details/individual-details';
import { OrganizationDetails } from './features/registration/organization-details/organization-details';
import { JoinCode } from './features/registration/join-code/join-code';
import { JoinInvitation } from './features/registration/join-invitation/join-invitation';
import { JoinCreatePassword } from './features/registration/join-create-password/join-create-password';
import { InviteTeam } from './features/registration/invite-team/invite-team';


// Auth Components
import { SignIn } from './features/auth/sign-in/sign-in';
import { CreateAccount } from './features/auth/create-account/create-account';
import { ChangeEmail } from './features/auth/change-email/change-email';
import { ForgetPassword } from './features/auth/forget-password/forget-password';
import { RecoveryVerification } from './features/auth/recovery-verification/recovery-verification';
import { NewPassword } from './features/auth/new-password/new-password';
import { PassUpdated } from './features/auth/pass-updated/pass-updated';
import { VerifyEmail } from './features/auth/verify-email/verify-email';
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
    path: 'sign-in',
    component: SignIn,
  },
  {
    path: 'create-account',
    component: CreateAccount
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
    path: 'recovery-verification',
    component: RecoveryVerification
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
    path: 'verify-email',
    component: VerifyEmail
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

  {
    path: 'register',
    component: ChoosePath,
  },

  {
    path: 'register/individual',
    component: IndividualDetails,
  },


  {
    path: 'register/organization',
    component: OrganizationDetails,
  },


  {
    path: 'join',
    component: JoinCode
  },

  {
    path: 'join/invitation',
    component: JoinInvitation
  },


  {
    path: 'join/create-password',
    component: JoinCreatePassword,

  },

  {
    path: 'invite-team',
    component: InviteTeam,
  },

];





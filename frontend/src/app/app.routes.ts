
import { Routes } from '@angular/router';
import { DashboardLayoutComponent } from './layouts/dashboard-layout/dashboard-layout.component';
import { Dashboard } from './features/dashboard/dashboard';
import { Tracker } from './features/tracker/tracker';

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
];

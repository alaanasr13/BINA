import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AuthLayout } from '../../shared/components/auth-layout/auth-layout';

@Component({
  selector: 'app-pass-updated',
  imports: [
    RouterLink,
    AuthLayout,
  ],
  templateUrl: './pass-updated.html',
  styleUrl: './pass-updated.scss',
})
export class PassUpdated {}
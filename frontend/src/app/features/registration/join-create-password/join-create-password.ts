
import { Component, inject } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { RegistrationLayout } from '../../shared/components/registration-layout/registration-layout';
import { FormField } from '../../shared/components/form-field/form-field';
import { findInvitationByCode } from '../../shared/data/mock-invitations';


@Component({
  imports: [
    ReactiveFormsModule,
    RouterLink,
    RegistrationLayout,
    FormField,
  ],
  selector: 'app-join-create-password',
  styleUrl: './join-create-password.scss',
  templateUrl: './join-create-password.html',
})
export class JoinCreatePassword {

  // =========================================
  // 1. Dependencies
  // =========================================

  private formBuilder = inject(FormBuilder);
  private router = inject(Router);
  private route = inject(ActivatedRoute);


  // =========================================
  // 2. Invitation Data
  // Get the invitation using the code in the URL
  // =========================================

  private invitationCode =
    this.route.snapshot.queryParamMap.get('code') ?? '';

  invitation = findInvitationByCode(this.invitationCode);


  // =========================================
  // 3. Password Visibility
  // =========================================

  showPassword = false;
  showConfirmPassword = false;


  // =========================================
  // 4. Registration Form
  // =========================================

  passwordForm = this.formBuilder.nonNullable.group({

    fullName: ['', Validators.required],

    // Email comes from the invitation and cannot be changed
    email: [
      this.invitation?.invitedEmail ?? '',
      [Validators.required, Validators.email],
    ],

    password: [
      '',
      [
        Validators.required,
        Validators.minLength(8),
      ],
    ],

    confirmPassword: ['', Validators.required],

  });


  // =========================================
  // 5. Form Controls
  // =========================================

  get fullName() {
    return this.passwordForm.controls.fullName;
  }

  get email() {
    return this.passwordForm.controls.email;
  }

  get password() {
    return this.passwordForm.controls.password;
  }

  get confirmPassword() {
    return this.passwordForm.controls.confirmPassword;
  }


  // =========================================
  // 6. Password Matching
  // =========================================

  get passwordMismatch(): boolean {
    return this.password.value !== this.confirmPassword.value;
  }


  // =========================================
  // 7. Join Organization
  // =========================================

  joinOrganization(): void {

    if (!this.invitation) {
      return;
    }

    if (
      this.passwordForm.invalid ||
      this.passwordMismatch
    ) {
      this.passwordForm.markAllAsTouched();
      return;
    }

    // Temporary navigation until the real API is connected.
    this.router.navigate(['/dashboard']);

  }

}

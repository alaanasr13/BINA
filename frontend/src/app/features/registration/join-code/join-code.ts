import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { RegistrationLayout } from '../../shared/components/registration-layout/registration-layout';
import { FormField } from '../../shared/components/form-field/form-field';

@Component({
  imports: [
    ReactiveFormsModule,
    RouterLink,
    RegistrationLayout,
    FormField,
  ],
  selector: 'app-join-code',
  styleUrl: './join-code.scss',
  templateUrl: './join-code.html',
})
export class JoinCode {

  private formBuilder = inject(FormBuilder);
  private router = inject(Router);

  // Invitation link or code: required, and it must have at least one non-space character
  invitationForm = this.formBuilder.nonNullable.group({
    invitationCode: ['', [Validators.required, Validators.pattern(/\S/)]],
  });

  // Shortcut used by the template to show the error message
  get invitationCode() {
    return this.invitationForm.controls.invitationCode;
  }

  // Continue button: validate first, then open the invitation page with the code
  continueToInvitation(): void {
    if (this.invitationForm.invalid) {
      this.invitationForm.markAllAsTouched();
      return;
    }

    this.router.navigate(['/join/invitation'], {
      queryParams: { code: this.extractCode(this.invitationCode.value) },
    });
  }

  // Accepts a full link or only the code, and returns just the code
  private extractCode(value: string): string {
    const text = value.trim();

    // A link that carries the code as ?code=XXXX
    const queryMatch = text.match(/[?&]code=([^&#]+)/);
    if (queryMatch) {
      return queryMatch[1];
    }

    // A link like bina.app/join/XXXX, or only the code: take the last part
    const lastPart = text.split(/[?#]/)[0].split('/').filter(Boolean).pop();
    return lastPart ?? text;
  }

}
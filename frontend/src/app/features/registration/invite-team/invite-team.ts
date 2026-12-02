
import { Component, inject } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';

import { RegistrationLayout } from '../../shared/components/registration-layout/registration-layout';
import { FormField } from '../../shared/components/form-field/form-field';
import { CustomDropdown } from '../../shared/components/custom-dropdown/custom-dropdown';

@Component({
  imports: [
    ReactiveFormsModule,
    RegistrationLayout,
    FormField,
    CustomDropdown,
  ],
  selector: 'app-invite-team',
  styleUrl: './invite-team.scss',
  templateUrl: './invite-team.html',
})
export class InviteTeam {

  // =========================================
  // 1. Dependencies
  // =========================================

  private formBuilder = inject(FormBuilder);
  private router = inject(Router);


  // =========================================
  // 2. Available Roles
  // =========================================

  roles = [
    'QS (Viewer)',
    'QS (Editor)',
    'Tracker (Editor)',
    'Tracker (Viewer)',
    'Admin',
  ];


  // =========================================
  // 3. Create Invitation Form Group
  // Each row contains an email and a role
  // =========================================

  private createInvitation() {
    return this.formBuilder.nonNullable.group({

      email: [
        '',
        [
          Validators.required,
          Validators.email,
        ],
      ],

      role: ['QS (Editor)', Validators.required],

    });
  }


  // =========================================
  // 4. Main Form
  // Start with two invitation rows
  // =========================================

  inviteForm = this.formBuilder.nonNullable.group({

    invitations: this.formBuilder.array([
      this.createInvitation(),
      this.createInvitation(),
    ]),

  });


  // =========================================
  // 5. Invitations FormArray
  // Gives access to all invitation rows
  // =========================================

  get invitations() {
    return this.inviteForm.controls.invitations;
  }


  // =========================================
  // 6. Add Another Invitation
  // Adds a new empty row
  // =========================================

  addInvitation(): void {
    this.invitations.push(this.createInvitation());
  }


  // =========================================
  // 7. Send Invitations
  // Temporary navigation until API integration
  // =========================================

  sendInvitations(): void {

    if (this.inviteForm.invalid) {
      this.inviteForm.markAllAsTouched();
      return;
    }

    const invitationData = this.inviteForm.getRawValue();

    console.log('Invitations:', invitationData.invitations);

    // Temporary navigation until the invitation API is connected.
    this.router.navigate(['/dashboard']);

  }


  // =========================================
  // 8. Skip for Now
  // =========================================

  skipForNow(): void {
    this.router.navigate(['/dashboard']);
  }

}

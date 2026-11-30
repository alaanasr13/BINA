import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { PageHeader } from '../../shared/components/page-header/page-header';
import { FormField } from '../../shared/components/form-field/form-field';

@Component({
  selector: 'app-contact-sales',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, PageHeader, FormField],
  templateUrl: './enterprise-contact.html',
  styleUrl: './enterprise-contact.scss',
})
export class EnterpriseContact {

  private fb = inject(FormBuilder);

  // Contact Form
  // Fields match the Figma design

  contactForm = this.fb.group({
    fullName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    organization: ['', Validators.required],
    users: [null as number | null, [Validators.required, Validators.min(1)]],
    needs: [''],
  });

  // Submit
  // Temporary UI behavior until backend integration

  onSubmit(): void {
    if (this.contactForm.invalid) {
      this.contactForm.markAllAsTouched();
      return;
    }

    console.log(this.contactForm.value);
  }
}
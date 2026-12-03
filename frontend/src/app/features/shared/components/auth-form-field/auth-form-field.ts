import { Component, Input, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-auth-form-field',
  imports: [ReactiveFormsModule],
  templateUrl: './auth-form-field.html',
  styleUrl: './auth-form-field.scss',
})
export class AuthFormField {
  // The form control of this field (comes from the page)
  @Input({ required: true }) control!: FormControl<string>;

  // Used to connect the label with the input
  @Input({ required: true }) inputId!: string;

  @Input() label = '';
  @Input() type: 'text' | 'email' | 'password' = 'text';
  @Input() icon: 'user' | 'email' | 'lock' = 'user';
  @Input() placeholder = '';
  @Input() autocomplete = 'off';

  // Red border (the page decides when)
  @Input() invalid = false;

  // Error text under the field (empty = no error)
  @Input() errorText = '';

  // Password visibility (only used when type is password)
  isPasswordVisible = signal(false);

  get inputType(): string {
    return this.type === 'password' && this.isPasswordVisible()
      ? 'text'
      : this.type;
  }

  togglePasswordVisibility(): void {
    this.isPasswordVisible.update((visible) => !visible);
  }
}
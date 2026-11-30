
import { Component, Input } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-form-field',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './form-field.html',
  styleUrl: './form-field.scss',
})
export class FormField {

  // Text above the input
  @Input({ required: true }) label!: string;

  // Connects the label with the input
  @Input({ required: true }) inputId!: string;

  // Form control received from the parent form
  @Input({ required: true }) control!: FormControl<any>;

  @Input() type = 'text';
  @Input() placeholder = '';
  @Input() autocomplete = '';
  @Input() inputmode = '';
  @Input() maxlength: number | null = null;
  @Input() min: number | null = null;

  // true = show textarea instead of input
  @Input() multiline = false;

  // Determines when the validation message should appear
  get showError(): boolean {
    return this.control.invalid &&
      (this.control.touched || this.control.dirty);
  }

  // Returns the appropriate validation message
  get errorMessage(): string {

    if (this.control.hasError('required')) {
      return 'This field is required.';
    }

    if (this.control.hasError('email')) {
      return 'Please enter a valid email address.';
    }

    if (this.control.hasError('minlength')) {
      return 'The entered value is too short.';
    }

    if (this.control.hasError('maxlength')) {
      return 'The entered value is too long.';
    }

    if (this.control.hasError('pattern')) {
      return 'Please enter a valid value.';
    }

    return 'Please check this field.';
  }
}

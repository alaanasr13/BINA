import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-form-field',
  styleUrl: './form-field.scss',
  templateUrl: './form-field.html',
})
export class FormField {

  // Text of the label above the field
  @Input({ required: true }) label = '';

  // Id of the input or select inside, so the label is linked to it
  @Input({ required: true }) inputId = '';

}
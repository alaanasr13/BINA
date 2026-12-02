
import {
  Component,
  ElementRef,
  HostListener,
  Input,
  forwardRef,
} from '@angular/core';

import {
  ControlValueAccessor,
  NG_VALUE_ACCESSOR,
} from '@angular/forms';


@Component({
  selector: 'app-custom-dropdown',
  styleUrl: './custom-dropdown.scss',
  templateUrl: './custom-dropdown.html',

  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CustomDropdown),
      multi: true,
    },
  ],
})
export class CustomDropdown implements ControlValueAccessor {

  // =========================================
  // 1. Inputs
  // =========================================

  @Input() options: string[] = [];

  @Input() placeholder = 'Select an option';


  // =========================================
  // 2. Dropdown State
  // =========================================

  isOpen = false;

  value = '';

  disabled = false;


  // =========================================
  // 3. Reactive Forms Callbacks
  // =========================================

  private onChange: (value: string) => void = () => {};

  private onTouched: () => void = () => {};


  constructor(private elementRef: ElementRef) {}


  // =========================================
  // 4. Receive Value From FormControl
  // =========================================

  writeValue(value: string | null): void {
    this.value = value ?? '';
  }


  // =========================================
  // 5. Notify FormControl When Value Changes
  // =========================================

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }


  // =========================================
  // 6. Notify FormControl When Touched
  // =========================================

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }


  // =========================================
  // 7. Handle Disabled State
  // =========================================

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;

    if (isDisabled) {
      this.isOpen = false;
    }
  }


  // =========================================
  // 8. Open / Close Dropdown
  // =========================================

  toggleDropdown(): void {

    if (this.disabled) {
      return;
    }

    this.isOpen = !this.isOpen;

    if (!this.isOpen) {
      this.onTouched();
    }

  }


  // =========================================
  // 9. Select Option
  // =========================================

  selectOption(option: string): void {

    this.value = option;

    this.onChange(option);
    this.onTouched();

    this.isOpen = false;

  }


  // =========================================
  // 10. Close When Clicking Outside
  // =========================================

  @HostListener('document:click', ['$event'])
  closeOnOutsideClick(event: MouseEvent): void {

    const clickedInside = this.elementRef.nativeElement.contains(
      event.target
    );

    if (!clickedInside && this.isOpen) {

      this.isOpen = false;

      this.onTouched();

    }

  }

}

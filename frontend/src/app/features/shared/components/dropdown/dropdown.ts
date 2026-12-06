import { Component, ElementRef, inject, input, model, signal } from '@angular/core';

@Component({
  selector: 'app-dropdown',
  styleUrl: './dropdown.scss',
  templateUrl: './dropdown.html',
})
export class Dropdown {
  private host = inject<ElementRef<HTMLElement>>(ElementRef);

  options = input.required<string[]>();
  value = model('');
  label = input('');
  placeholder = input('');
  invalid = input(false);

  open = signal(false);
  activeIndex = signal(-1);

  toggle(): void {
    if (this.open()) {
      this.close();
    } else {
      this.show();
    }
  }

  select(option: string): void {
    this.value.set(option);
    this.close();
  }

  onKeydown(event: KeyboardEvent): void {
    const last = this.options().length - 1;

    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        event.preventDefault();

        if (!this.open()) {
          this.show();
          return;
        }

        const step = event.key === 'ArrowDown' ? 1 : -1;
        this.activeIndex.set(Math.min(Math.max(this.activeIndex() + step, 0), last));
        break;
      }
      case 'Enter':
        if (this.open() && this.activeIndex() >= 0) {
          event.preventDefault();
          this.select(this.options()[this.activeIndex()]);
        }
        break;
      case 'Escape':
        if (this.open()) {
          event.stopPropagation();
          this.close();
        }
        break;
    }
  }

  // لما الفوكس يطلع من الـ dropdown القايمة تتقفل
  onFocusOut(event: FocusEvent): void {
    if (!this.host.nativeElement.contains(event.relatedTarget as Node | null)) {
      this.close();
    }
  }

  private show(): void {
    this.open.set(true);
    this.activeIndex.set(this.options().indexOf(this.value()));
  }

  private close(): void {
    this.open.set(false);
    this.activeIndex.set(-1);
  }
}
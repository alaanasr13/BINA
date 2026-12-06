import { afterNextRender, Component, ElementRef, inject, output, signal } from '@angular/core';
import { Dialog } from '../../shared/components/dialog/dialog';
import { Dropdown } from '../../shared/components/dropdown/dropdown';
import { MEMBER_ROLES } from '../../shared/data/mock-project-data';

export interface Invitation {
  email: string;
  role: string;
}

interface InviteRow {
  id: number;
  email: string;
  role: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

@Component({
  imports: [Dialog, Dropdown],
  selector: 'app-invite-member-dialog',
  styleUrl: './invite-member-dialog.scss',
  templateUrl: './invite-member-dialog.html',
})
export class InviteMemberDialog {
  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private nextId = 2;

  readonly roles = MEMBER_ROLES;

  invited = output<Invitation[]>();
  closed = output<void>();

  rows = signal<InviteRow[]>([{ id: 1, email: '', role: 'QS (Editor)' }]);
  error = signal('');

  constructor() {
    afterNextRender(() =>
      this.host.nativeElement.querySelector<HTMLInputElement>('input')?.focus(),
    );
  }

  addRow(): void {
    this.rows.update((rows) => [...rows, { id: this.nextId++, email: '', role: 'QS (Editor)' }]);
  }

  setEmail(id: number, event: Event): void {
    const email = (event.target as HTMLInputElement).value;

    this.rows.update((rows) => rows.map((row) => (row.id === id ? { ...row, email } : row)));
    this.error.set('');
  }

  setRole(id: number, role: string): void {
    this.rows.update((rows) => rows.map((row) => (row.id === id ? { ...row, role } : row)));
  }

  send(event: Event): void {
    event.preventDefault();

    const valid = this.rows()
      .map((row) => ({ email: row.email.trim(), role: row.role }))
      .filter((row) => EMAIL_PATTERN.test(row.email));

    if (valid.length === 0) {
      this.error.set('Enter at least one valid email address.');
      return;
    }

    this.invited.emit(valid);
  }
}
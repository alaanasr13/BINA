import {
  afterNextRender,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  linkedSignal,
  output,
  signal,
  WritableSignal,
} from '@angular/core';
import { Dialog } from '../../shared/components/dialog/dialog';
import { Dropdown } from '../../shared/components/dropdown/dropdown';
import {
  PROJECT_LOCATIONS,
  PROJECT_TYPES,
  ProjectDetails,
} from '../../shared/data/mock-project-data';

@Component({
  imports: [Dialog, Dropdown],
  selector: 'app-edit-details-dialog',
  styleUrl: './edit-details-dialog.scss',
  templateUrl: './edit-details-dialog.html',
})
export class EditDetailsDialog {
  private host = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly locations = PROJECT_LOCATIONS;
  readonly types = PROJECT_TYPES;

  project = input.required<ProjectDetails>();

  saved = output<ProjectDetails>();
  closed = output<void>();

  // القيم بتبدأ من بيانات المشروع الحالية
  name = linkedSignal(() => this.project().name);
  location = linkedSignal(() => this.project().location);
  address = linkedSignal(() => this.project().address);
  type = linkedSignal(() => this.project().type);
  floors = linkedSignal(() => String(this.project().floors));
  area = linkedSignal(() => this.project().area.toLocaleString('en-US'));
  startDate = linkedSignal(() => this.project().startDate);
  finishDate = linkedSignal(() => this.project().finishDate);
  client = linkedSignal(() => this.project().client);
  notes = linkedSignal(() => this.project().notes);

  submitted = signal(false);

  nameInvalid = computed(() => this.submitted() && !this.name().trim());
  locationInvalid = computed(() => this.submitted() && !this.location());
  typeInvalid = computed(() => this.submitted() && !this.type());

  constructor() {
    afterNextRender(() =>
      this.host.nativeElement.querySelector<HTMLInputElement>('input')?.focus(),
    );
  }

  setText(target: WritableSignal<string>, event: Event): void {
    target.set((event.target as HTMLInputElement | HTMLTextAreaElement).value);
  }

  save(event: Event): void {
    event.preventDefault();
    this.submitted.set(true);

    if (!this.name().trim() || !this.location() || !this.type()) {
      return;
    }

    this.saved.emit({
      ...this.project(),
      name: this.name().trim(),
      location: this.location(),
      address: this.address().trim(),
      type: this.type(),
      floors: Number(this.floors()) || 0,
      area: Number(this.area().replace(/,/g, '')) || 0,
      startDate: this.startDate(),
      finishDate: this.finishDate(),
      client: this.client().trim(),
      notes: this.notes().trim(),
    });
  }
}
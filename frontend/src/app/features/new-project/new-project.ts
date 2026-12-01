import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  imports: [FormsModule],
  selector: 'app-new-project',
  styleUrl: './new-project.css',
  templateUrl: './new-project.html',
})
export class NewProject {
  projectName: string = '';
  city: string = '';
  address: string = '';
  projectType: string = '';
  numberOfFloors: number | null = null;
  builtUpArea: number | null = null;
  startDate: string = '';
  expectedFinishDate: string = '';
  client: string = '';
  notes: string = '';

  constructor(private router: Router) {}

  get isDateInvalid(): boolean {
    return (
      this.startDate !== '' &&
      this.expectedFinishDate !== '' &&
      this.expectedFinishDate <= this.startDate
    );
  }

  get isFloorsInvalid(): boolean {
    return (
      this.numberOfFloors !== null &&
      (this.numberOfFloors < 1 || !Number.isInteger(this.numberOfFloors))
    );
  }

  get isAreaInvalid(): boolean {
    return this.builtUpArea !== null && this.builtUpArea < 0;
  }

  get hasValidationErrors(): boolean {
    return (
      this.projectName.trim() === '' ||
      this.isDateInvalid ||
      this.isFloorsInvalid ||
      this.isAreaInvalid
    );
  }

  cancelProject(): void {
    this.router.navigate(['/projects']);
  }

  createProject(form: NgForm): void {
    if (form.invalid || this.hasValidationErrors) {
      form.control.markAllAsTouched();
      return;
    }

    const projectData = {
      ...form.value,
      projectName: this.projectName.trim(),
    };

    console.log(projectData);
  }
}

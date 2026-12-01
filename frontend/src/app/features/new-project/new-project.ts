import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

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




  get isDateInvalid(): boolean {
    return (
      this.startDate !== '' &&
      this.expectedFinishDate !== '' &&
      this.expectedFinishDate <= this.startDate
    );
  }
}

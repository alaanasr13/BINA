import { Component, signal } from '@angular/core';





interface DrawingFile {
  id: number;
  file: File;
  progress: number;
  isUploading: boolean;
}



@Component({
  imports: [],
  selector: 'app-upload-drawings',
  styleUrl: './upload-drawings.css',
  templateUrl: './upload-drawings.html',
})
export class UploadDrawings {
  private nextFileId = 1;
  selectedFiles = signal<DrawingFile[]>([]);

  fileError = '';

  isDragging = false;

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;

    if (!input.files?.length) return;

    this.fileError = '';

    for (const file of Array.from(input.files)) {
      this.handleFile(file);
    }

    input.value = '';
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = true;
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = false;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = false;

    const files = event.dataTransfer?.files;

    if (!files?.length) return;

    this.fileError = '';

    for (const file of Array.from(files)) {
      this.handleFile(file);
    }
  }

  private handleFile(file: File): void {
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      this.fileError = 'Only PDF files are supported.';
      return;
    }

    const id = this.nextFileId++;

    this.selectedFiles.update((files) => [
      ...files,
      {
        id: id,
        file: file,
        progress: 0,
        isUploading: true,
      },
    ]);

    this.startFileProgress(id);
  }

  removeFile(id: number): void {
    const timer = this.fileTimers.get(id);

    if (timer !== undefined) {
      clearInterval(timer);
      this.fileTimers.delete(id);
    }

    this.selectedFiles.update((files) => files.filter((item) => item.id !== id));

    this.fileError = '';
  }

  ngOnDestroy(): void {
    this.fileTimers.forEach((timer) => clearInterval(timer));
    this.fileTimers.clear();
  }
  private fileTimers = new Map<number, ReturnType<typeof setInterval>>();

  private startFileProgress(id: number): void {
    let progress = 0;

    const timer = setInterval(() => {
      progress = Math.min(progress + 5, 100);

      this.selectedFiles.update((files) =>
        files.map((item) =>
          item.id === id
            ? {
                ...item,
                progress: progress,
                isUploading: progress < 100,
              }
            : item,
        ),
      );

      if (progress === 100) {
        clearInterval(timer);
        this.fileTimers.delete(id);
      }
    }, 200);

    this.fileTimers.set(id, timer);
  }
}

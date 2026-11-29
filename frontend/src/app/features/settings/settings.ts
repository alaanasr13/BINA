import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  imports: [FormsModule],
  selector: 'app-settings',
  styleUrl: './settings.css',
  templateUrl: './settings.html',
})
export class Settings {
  profile = {
    fullName: 'Alaa Medhat',
    initials: 'AM',
    email: 'alaa@example.com',
    phone: '+20 100 123 4567',
    country: 'Egypt',
    specialty: 'Quantity surveying',
    jobTitle: 'Quantity Surveyor',
    language: 'English',
    accountType: 'Individual account',
    planName: 'Professional',
    billingCycle: 'Billed monthly',
    timezone: '(GMT+2) Cairo',
    photo: '',
  };

  draftProfile = { ...this.profile };

  activeSection = 'profile';

  isEditing = false;

  currentPassword = '';
  newPassword = '';
  confirmPassword = '';

  showCurrentPassword = false;
  showNewPassword = false;

  passwordStrength = 0;

  selectSection(section: string) {
    this.activeSection = section;

    if (section !== 'profile') {
      this.isEditing = false;
    }
  }

  editProfile() {
    this.draftProfile = { ...this.profile };
    this.isEditing = true;
  }

  cancelEdit() {
    this.isEditing = false;
  }

  saveProfile() {
    if (this.draftProfile.fullName.trim() === '') {
      alert('Full name is required.');
      return;
    }

    this.profile = { ...this.draftProfile };

    this.profile.initials = this.profile.fullName
      .trim()
      .split(' ')
      .filter((name) => name !== '')
      .map((name) => name.charAt(0))
      .slice(0, 2)
      .join('')
      .toUpperCase();

    this.isEditing = false;
  }

  changePhoto(files: FileList | null) {
    const file = files?.[0];

    if (!file) {
      return;
    }

    console.log(file.type);

    if (file.type !== 'image/png' && file.type !== 'image/jpeg' && file.type !== 'image/webp') {
      alert('Please select a PNG, JPG or WEBP image.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('Image size must not exceed 5 MB.');
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      this.draftProfile.photo = reader.result as string;
    };

    reader.readAsDataURL(file);
  }

  removePhoto() {
    this.draftProfile.photo = '';
  }

  checkPasswordStrength() {
    this.passwordStrength = 0;

    if (this.newPassword.length >= 8) {
      this.passwordStrength++;
    }

    if (/[A-Za-z]/.test(this.newPassword)) {
      this.passwordStrength++;
    }

    if (/[0-9]/.test(this.newPassword)) {
      this.passwordStrength++;
    }

    if (/[^A-Za-z0-9\s]/.test(this.newPassword)) {
      this.passwordStrength++;
    }
  }
}





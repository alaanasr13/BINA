import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { RegistrationLayout } from '../../shared/components/registration-layout/registration-layout';
import { OptionCard } from '../../shared/components/option-card/option-card';

@Component({
  imports: [
    RegistrationLayout,
    OptionCard,
    RouterLink,
  ],
  selector: 'app-choose-path',
  styleUrl: './choose-path.scss',
  templateUrl: './choose-path.html',
})
export class ChoosePath {}
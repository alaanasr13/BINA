import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';

import { RegistrationLayout } from '../../shared/components/registration-layout/registration-layout';
import { findInvitationByCode } from '../../shared/data/mock-invitations';

@Component({
  imports: [
    RouterLink,
    RegistrationLayout,
  ],
  selector: 'app-join-invitation',
  styleUrl: './join-invitation.scss',
  templateUrl: './join-invitation.html',
})
export class JoinInvitation {

  private router = inject(Router);
  private route = inject(ActivatedRoute);

  // The code in the URL (?code=...), updated whenever the URL changes
  private code = toSignal(
    this.route.queryParamMap.pipe(map((params) => params.get('code') ?? '')),
    { initialValue: '' },
  );

  // Mock lookup by code. Replace it with a real service or API call later.
  private invitation = computed(() => findInvitationByCode(this.code()));

  // The invitation when it can be used, otherwise null (shows the invalid state)
  validInvitation = computed(() => {
    const invitation = this.invitation();
    return invitation?.status === 'valid' ? invitation : null;
  });

  // Text of the error box in the invalid state
  invalidMessage = computed(() =>
    this.invitation()
      ? {
          title: 'Invitation expired',
          text: 'Invitations are valid for 7 days. Ask your admin to send a new one.',
        }
      : {
          title: 'Invitation not found',
          text: 'Check the link or code and try again, or ask your admin to send a new one.',
        },
  );

  // Accept button: join the organization, then create the password.
  // The code goes along so the next page knows which invitation it is.
  acceptInvitation(): void {
    // Accept the invitation here later (service or API)
    this.router.navigate(['/join/create-password'], {
      queryParams: { code: this.code() },
    });
  }

}
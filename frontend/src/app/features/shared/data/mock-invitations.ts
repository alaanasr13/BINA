// Mock invitations used until the real API is ready.

export type InvitationStatus = 'valid' | 'expired';

export interface MockInvitation {
  code: string;
  status: InvitationStatus;
  organizationName: string;
  organizationShortName: string;
  inviterName: string;
  role: string;
  invitedEmail: string;
}

export const MOCK_INVITATIONS: MockInvitation[] = [
  {
    code: 'NX7-4K9-2QF',
    status: 'valid',
    organizationName: 'Nile Engineering Consultants',
    organizationShortName: 'Nile Engineering',
    inviterName: 'Mohamed Ashraf',
    role: 'Engineer',
    invitedEmail: 'sara@nile-eng.com',
  },
  {
    code: 'EXP-1234-OLD',
    status: 'expired',
    organizationName: 'Delta Construction',
    organizationShortName: 'Delta Construction',
    inviterName: 'Omar Hassan',
    role: 'Quantity Surveyor',
    invitedEmail: 'omar@delta-const.com',
  },
];

// Accepts a full link (bina.app/join/NX7-4K9-2QF) or just the code.
// Returns undefined when the code is not found.
export function findInvitationByCode(input: string): MockInvitation | undefined {
  const code = input.trim().split('/').filter(Boolean).pop()?.toUpperCase();

  return MOCK_INVITATIONS.find((invitation) => invitation.code === code);
}
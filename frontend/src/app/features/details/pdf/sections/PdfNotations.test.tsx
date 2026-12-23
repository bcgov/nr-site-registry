import React from 'react';
import { render, screen } from '@testing-library/react';

jest.mock('@react-pdf/renderer', () => ({
  View: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  Text: ({ children, ...props }: any) => <span {...props}>{children}</span>,
  StyleSheet: { create: (s: any) => s },
  Font: { register: jest.fn() },
}));

jest.mock('../../../../helpers/utility', () => ({
  formatDate: (value: string | null) => value ?? '',
}));

import PdfNotations from './PdfNotations';

describe('PdfNotations', () => {
  it('shows Required Date from requirementDueDate and Requirement Received Date from requirementReceivedDate', () => {
    render(
      <PdfNotations
        notations={[
          {
            id: '119260',
            etypCode: 'RIAIP',
            eclsCode: 'EMA',
            psnorgId: '1',
            eventDate: '2023-11-15',
            completionDate: '2023-11-15',
            requirementDueDate: '2025-02-15',
            requirementReceivedDate: '2025-01-09',
            requiredAction:
              'A STATEMENT SIGNED BY AN AP MUST BE SUBMITTED TO THE DIRECTOR EVERY YEAR.',
            note: null,
            notationParticipant: [],
          } as any,
        ]}
        notationTypeData={[]}
        notationClassData={[]}
        ministryContactData={[]}
        notationParticRoleData={[]}
      />,
    );

    const requiredDate = screen.getByText('Required Date').parentElement;
    const receivedDate = screen.getByText(
      'Requirement Received Date',
    ).parentElement;

    expect(requiredDate).toHaveTextContent('2025-02-15');
    expect(receivedDate).toHaveTextContent('2025-01-09');
    expect(
      screen.getByText(
        'A STATEMENT SIGNED BY AN AP MUST BE SUBMITTED TO THE DIRECTOR EVERY YEAR.',
      ),
    ).toBeInTheDocument();
  });
});

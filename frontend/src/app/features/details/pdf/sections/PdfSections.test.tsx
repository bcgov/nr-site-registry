import React from 'react';
import { render, screen } from '@testing-library/react';

jest.mock('@react-pdf/renderer', () => ({
  View: ({ children }: any) => <div>{children}</div>,
  Text: ({ children }: any) => <span>{children}</span>,
}));

jest.mock('../PdfStyles', () => ({
  pdfStyles: {
    section: {},
    sectionTitle: {},
    subSectionTitle: {},
    noData: {},
    row: {},
    label: {},
    value: {},
    tableHeader: {},
    tableHeaderCell: {},
    tableRow: {},
    tableRowAlt: {},
    tableCell: {},
  },
}));

import PdfDocuments from './PdfDocuments';
import PdfNotations from './PdfNotations';
import PdfParticipants from './PdfParticipants';
import PdfLandUses from './PdfLandUses';
import PdfParcelDescriptions from './PdfParcelDescriptions';

describe('PDF report sections — SRS-1762 fidelity', () => {
  test('PdfDocuments renders all participants with independent roles without labeling reviewers or recipients as authors', () => {
    render(
      <PdfDocuments
        documents={[
          {
            id: '5124',
            title: 'AMOCO GUIDELINES',
            submissionDate: '1991-03-28T00:00:00.000Z',
            documentDate: '1991-03-01T00:00:00.000Z',
            documentParticipants: [
              {
                docParticId: '15162',
                psnorgId: '5342',
                displayName: 'AMOCO CANADA PETROLEUM COMPANY LTD.',
                dprCode: 'ATH',
                roleDescription: 'AUTHOR',
                location: 'CALGARY, AB',
              },
              {
                docParticId: '15163',
                psnorgId: '4695',
                displayName: 'JOHNSON, DAVE',
                dprCode: 'REV',
                roleDescription: 'REVIEWER',
                location: 'VICTORIA, BC',
              },
            ],
          },
        ]}
      />,
    );

    expect(screen.getByText('AMOCO GUIDELINES')).toBeInTheDocument();
    expect(screen.getByText(/JOHNSON, DAVE \(REVIEWER\)/)).toBeInTheDocument();
    expect(
      screen.getByText(/AMOCO CANADA PETROLEUM COMPANY LTD\. \(AUTHOR\)/),
    ).toBeInTheDocument();
  });

  test('PdfNotations displays organizationName and sis_addresses location instead of duplicating displayName', () => {
    render(
      <PdfNotations
        notations={[
          {
            id: '98214',
            siteId: '23665',
            psnorgId: '29693',
            etypCode: 'SPREC',
            eclsCode: 'EMA',
            eventDate: '2020-05-28T00:00:00.000Z',
            completionDate: null,
            requirementDueDate: null,
            requirementReceivedDate: null,
            requiredAction: null,
            note: null,
            whenCreated: '2020-05-28T00:00:00.000Z',
            notationParticipant: [
              {
                eventParticId: 'ep-1',
                eventId: '98214',
                eprCode: 'SUB',
                roleDescription: 'SITE PROFILE SUBMITTED BY',
                psnorgId: '15554',
                displayName:
                  'OIL AND GAS COMMISSION (COMPLIANCE AND ENFORCEMENT BRANCH)',
                organizationName: 'OIL AND GAS COMMISSION',
                location: '200, 10003-110 AVENUE, FORT ST JOHN, BC',
                whenCreated: '2020-05-28T00:00:00.000Z',
              },
              {
                eventParticId: 'ep-2',
                eventId: '98214',
                eprCode: 'SB',
                roleDescription: 'SUBMITTED BY',
                psnorgId: '33391',
                displayName: 'AUSENCO SUSTAINABILITY INC.',
                organizationName: 'AUSENCO SUSTAINABILITY INC.',
                location: '4515 CENTRAL BLVD, BURNABY, BC V5H 0C6',
                whenCreated: '2020-05-28T00:00:00.000Z',
              },
            ],
          } as any,
        ]}
        notationTypeData={[]}
        notationClassData={[]}
        ministryContactData={[]}
        notationParticRoleData={[
          { key: 'SUB', value: 'SITE PROFILE SUBMITTED BY' },
          { key: 'SB', value: 'SUBMITTED BY' },
        ]}
      />,
    );

    expect(
      screen.getByText('200, 10003-110 AVENUE, FORT ST JOHN, BC'),
    ).toBeInTheDocument();
    expect(screen.getByText('OIL AND GAS COMMISSION')).toBeInTheDocument();
    expect(
      screen.getByText('4515 CENTRAL BLVD, BURNABY, BC V5H 0C6'),
    ).toBeInTheDocument();
  });

  test('PdfParticipants displays location and retains role description', () => {
    render(
      <PdfParticipants
        participants={[
          {
            id: '194757',
            particRoleId: 'role-uuid-1',
            displayName: 'ACTIVE EARTH',
            location: '201 - 3989 HENNING DRIVE, BURNABY, BC V5C 6P8',
            prCode: 'EC',
            description: 'ENVIRONMENTAL CONSULTANT/CONTRACTOR',
            effectiveDate: '2026-06-02T00:00:00.000Z',
            endDate: null,
            note: '',
          },
        ]}
        participantRoleData={[
          { key: 'EC', value: 'ENVIRONMENTAL CONSULTANT/CONTRACTOR' },
        ]}
      />,
    );

    expect(
      screen.getByText('ENVIRONMENTAL CONSULTANT/CONTRACTOR'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('201 - 3989 HENNING DRIVE, BURNABY, BC V5C 6P8'),
    ).toBeInTheDocument();
  });

  test('PdfLandUses formats profileDateReceived cleanly without raw timestamps', () => {
    render(
      <PdfLandUses
        landUses={[
          {
            guid: 'lu-1',
            lutCode: 'I2',
            landUse: { description: 'PULP MILL OPERATION' },
            note: 'INSERTED FOR SITE PROFILE DATED 2006-06-09',
            profileDateReceived: '2006-06-09T00:00:00.000Z',
          },
        ]}
      />,
    );

    expect(screen.getByText('PULP MILL OPERATION')).toBeInTheDocument();
    expect(screen.getByText('June 9, 2006')).toBeInTheDocument();
  });

  test('PdfParcelDescriptions formats authoritative Date Noted cleanly and keeps null empty', () => {
    render(
      <PdfParcelDescriptions
        parcelDescriptions={[
          {
            id: '41623',
            descriptionType: 'Parcel ID',
            idPinNumber: '010311327',
            dateNoted: '2022-08-17T00:00:00.000Z',
            landDescription: 'LOT B',
          },
        ]}
      />,
    );

    expect(screen.getByText('August 17, 2022')).toBeInTheDocument();
  });
});

import {
  flattenDocumentsForSave,
  flattenParticipantsForSave,
  formatDocumentAuthors,
  formatParticipantRoles,
} from './duplicateRecordDisplay';
import { UserActionEnum } from '../../common/userActionEnum';

describe('duplicate record display helpers', () => {
  it('joins every document author for display', () => {
    expect(
      formatDocumentAuthors({
        displayName: 'TECHNOLOGY RESOURCE INC',
        authors: [
          { displayName: 'TECHNOLOGY RESOURCE INC' },
          { displayName: 'WALTON, DOUG G' },
          { displayName: 'WESTFAIR PROPERTIES LIMITED' },
        ],
      }),
    ).toBe(
      'TECHNOLOGY RESOURCE INC, WALTON, DOUG G, WESTFAIR PROPERTIES LIMITED',
    );
  });

  it('joins every participant role for display', () => {
    expect(
      formatParticipantRoles({
        description: 'NOTICE RECIPIENT',
        roleDescriptions: 'NOTICE RECIPIENT, PROPERTY OWNER',
        roles: [
          { description: 'NOTICE RECIPIENT' },
          { description: 'PROPERTY OWNER' },
        ],
      }),
    ).toBe('NOTICE RECIPIENT, PROPERTY OWNER');
  });

  it('flattens grouped documents back to one save row per author', () => {
    const flattened = flattenDocumentsForSave([
      {
        id: '93',
        title: 'SITE INVESTIGATION',
        apiAction: UserActionEnum.updated,
        authors: [
          {
            docParticId: '273',
            psnorgId: '1',
            displayName: 'TECHNOLOGY RESOURCE INC',
          },
          {
            docParticId: '275',
            psnorgId: '2',
            displayName: 'WESTFAIR PROPERTIES LIMITED',
          },
        ],
      },
    ]);

    expect(flattened).toHaveLength(2);
    expect(flattened.map((row) => row.docParticId)).toEqual(['273', '275']);
    expect(flattened.every((row) => row.id === '93')).toBe(true);
    expect(
      flattened.every((row) => row.apiAction === UserActionEnum.updated),
    ).toBe(true);
  });

  it('flattens grouped participants back to one save row per role', () => {
    const flattened = flattenParticipantsForSave([
      {
        id: '457',
        displayName: 'WESTFAIR PROPERTIES LIMITED',
        apiAction: UserActionEnum.deleted,
        roles: [
          { particRoleId: 'role-1', prCode: 'NOTREC' },
          { particRoleId: 'role-2', prCode: 'POWNR' },
        ],
      },
    ]);

    expect(flattened).toHaveLength(2);
    expect(flattened.map((row) => row.particRoleId)).toEqual([
      'role-1',
      'role-2',
    ]);
    expect(flattened.every((row) => row.id === '457')).toBe(true);
  });
});

import { columns } from './parcelDescriptionsConfig';

describe('parcelDescriptionsConfig', () => {
  it('shows the site-profile completion date so repeated parcel links can be distinguished', () => {
    expect(columns.map((column) => column.graphQLPropertyName)).toEqual(
      expect.arrayContaining(['dateNoted', 'sprofDateCompleted']),
    );
    expect(
      columns.find(
        (column) => column.graphQLPropertyName === 'sprofDateCompleted',
      )?.displayName,
    ).toBe('Site Profile Completed');
  });
});

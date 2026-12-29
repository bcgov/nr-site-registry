import { configureStore } from '@reduxjs/toolkit';
import { getAxiosInstance, hasSiteRole } from '../../../helpers/utility';
import reducer, { fetchSitesDetails } from './SiteSlice';

jest.mock('../../../helpers/utility', () => ({
  ...jest.requireActual('../../../helpers/utility'),
  getAxiosInstance: jest.fn(),
  hasSiteRole: jest.fn(),
}));

describe('opening a site', () => {
  it.each([
    ['the signed-in details', true, 'findSiteBySiteIdLoggedInUser'],
    ['the public details', false, 'findSiteBySiteId'],
  ])('asks for %s when hasSiteRole is %s', async (_details, role, query) => {
    const post = jest.fn().mockResolvedValue({
      data: { data: { [query]: { data: { id: '182' } } } },
    });
    (hasSiteRole as jest.Mock).mockReturnValue(role);
    (getAxiosInstance as jest.Mock).mockReturnValue({ post });
    const store = configureStore({ reducer: { sites: reducer } });

    const { payload } = await store.dispatch(
      fetchSitesDetails({ siteId: '182', showPending: false }),
    );

    expect(payload).toEqual({ id: '182' });
    expect(post.mock.calls[0][1].operationName).toBe(query);
  });
});

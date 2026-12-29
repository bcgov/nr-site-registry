import { render, screen } from '@testing-library/react';
import { canAddToCartOrFolio } from './utility';
import { SiteDetailsDrawerContent } from '../features/map/siteDrawer/SiteDetailsDrawerContent';
import { SearchResultsActions } from '../features/site/searchResults/SearchResultsActions';

jest.mock('react-redux', () => ({ useDispatch: () => jest.fn() }));
jest.mock('react-router-dom', () => ({ Link: () => null }));
jest.mock('react-oidc-context', () => ({ useAuth: () => ({ user: null }) }));
jest.mock('../../graphql/generated', () => ({
  useMapSearch_FindSiteBySiteIdQuery: () => ({}),
  useMapSearch_FindSiteBySiteIdLoggedInUserQuery: () => ({}),
  useMapSearch_AddCartItemMutation: () => [jest.fn(), {}],
}));
jest.mock('../features/cart/CartSlice', () => ({}));
jest.mock('../features/map/mapSearchContext/MapSearchContext', () => ({
  useMapSearchContext: () => ({ selectedSiteId: '9' }),
}));
jest.mock('../features/folios/AddToFolio', () => ({
  __esModule: true,
  default: () => <button>Folio</button>,
}));
jest.mock('./utility', () => ({
  canAddToCartOrFolio: jest.fn(),
  hasSiteRole: () => false,
}));

describe('the cart and folio buttons', () => {
  it.each([
    ['on the search results', true],
    ['on the search results', false],
    ['on the map', true],
    ['on the map', false],
  ])('%s show only to those who can use them: %s', (page, offered) => {
    (canAddToCartOrFolio as jest.Mock).mockReturnValue(offered);

    render(
      page === 'on the map' ? (
        <SiteDetailsDrawerContent mapRef={{ current: null }} />
      ) : (
        <SearchResultsActions selectedRows={[]} exportColumns={[]} />
      ),
    );

    expect(screen.queryAllByText(/folio|cart/i)).toHaveLength(offered ? 2 : 0);
  });
});

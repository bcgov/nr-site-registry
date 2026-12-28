import { render, fireEvent, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import UserAccount from './UserAccount';
import avatar from '../../images/avatar.png';
import { Provider } from 'react-redux';
import configureStore from 'redux-mock-store';
import thunk from 'redux-thunk';

jest.mock('react-oidc-context', () => ({
  useAuth: () => ({ removeUser: () => Promise.resolve() }),
}));

const mockStore = configureStore([thunk]);
describe('UserAccount component', () => {
  let store;

  beforeEach(() => {
    store = mockStore({
      UserAccount: {},
    });
  });

  it('renders without crashing', () => {
    render(
      <Provider store={store}>
        <UserAccount />
      </Provider>,
    );
  });

  it('toggles dropdown arrow on click', () => {
    const { getByLabelText } = render(
      <Provider store={store}>
        <UserAccount />
      </Provider>,
    );
    const toggleButton = getByLabelText('Account Menu');
    fireEvent.click(toggleButton);
    expect(toggleButton).toHaveAttribute('aria-expanded', 'true');
  });

  it('shows account menu when dropdown is expanded', () => {
    const { getByLabelText, getByRole } = render(
      <Provider store={store}>
        <UserAccount />
      </Provider>,
    );
    const toggleButton = getByLabelText('Account Menu');
    fireEvent.click(toggleButton);
    const accountMenu = getByRole('menu', { name: 'Account Menu' });
    expect(accountMenu).toBeInTheDocument();
  });

  it.each([
    ['desktop', false],
    ['mobile', true],
  ])(
    'signs out through the realm that signed the user in, on %s',
    async (view, mobileView) => {
      const { REACT_APP_AUTH_LOGOUT_REDIRECT_URI: before } = process.env;
      process.env.REACT_APP_AUTH_LOGOUT_REDIRECT_URI = `#env-${view}`;
      window._env_ = { REACT_APP_AUTH_LOGOUT_REDIRECT_URI: '#config-js' };

      render(<UserAccount mobileView={mobileView} />);
      fireEvent.click(screen.getByLabelText('Account Menu Button'));
      fireEvent.click(await screen.findByLabelText('Log Out'));

      await waitFor(() => expect(window.location.hash).toBe(`#env-${view}`));

      delete window._env_;
      delete process.env.REACT_APP_AUTH_LOGOUT_REDIRECT_URI;
      if (before !== undefined) {
        process.env.REACT_APP_AUTH_LOGOUT_REDIRECT_URI = before;
      }
    },
  );
});

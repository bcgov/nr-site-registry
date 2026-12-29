import { useCallback, useEffect } from 'react';
import { useAuth } from 'react-oidc-context';
import './App.css';
import Header from './app/components/navigation/Header';
import { Outlet } from 'react-router-dom';
import '@bcgov/bc-sans/css/BCSans.css';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import SideBar from './app/components/navigation/SideBar';
import SitePlatformLayout from './app/components/navigation/platform/SitePlatformLayout';
import { usePlatformNav } from './app/components/navigation/platform/usePlatformNav';
import '@bcgov/bc-sans/css/BCSans.css';

function App() {
  // SRS-1828: the shared platform navigation, for SITE staff while REACT_APP_PLATFORM_NAV is on.
  const platformNav = usePlatformNav();

  if (platformNav) {
    return (
      <>
        <SitePlatformLayout nav={platformNav}>
          <Outlet />
        </SitePlatformLayout>
        <ToastContainer />
      </>
    );
  }

  return (
    <div className="container-fluid p-0">
      <Header />
      <div className="row m-0 p-0">
        <div className="d-none d-md-block p-0 position-fixed sidebar-container">
          <SideBar />
        </div>
        <div className="col p-0 content-container">
          <Outlet />
        </div>
      </div>

      <ToastContainer />
    </div>
  );
}

export default App;

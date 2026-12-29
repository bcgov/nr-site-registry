// Local runtime config. OpenShift replaces this file with the frontend ConfigMap.
window["_env_"] = {
  "REACT_APP_BACKEND_API": "http://localhost:4007",
  "REACT_APP_AUTH_AUTHORITY": "https://epd-keycloak-dev.apps.silver.devops.gov.bc.ca/auth/realms/forms-flow-ai/",
  "REACT_APP_AUTH_CLIENT_ID": "site-web",
  "REACT_APP_AUTH_REDIRECT_URI": "http://localhost:4000",
  "REACT_APP_AUTH_LOGOUT_REDIRECT_URI": "https://logontest7.gov.bc.ca/clp-cgi/logoff.cgi?retnow=1&returl=https://epd-keycloak-dev.apps.silver.devops.gov.bc.ca/auth/realms/forms-flow-ai/protocol/openid-connect/logout?post_logout_redirect_uri=http://localhost:4000",
  "REACT_APP_AUTH_RESPONSE_TYPE": "code",
  "REACT_APP_AUTH_SCOPE": "openid profile",
  "REACT_APP_AUTH_FILTER_PROTOCOL_CLAIMS": "true",
  "REACT_APP_AUTH_LOAD_USER_INFO": "true",
  "REACT_APP_AUTH_REVOKE_TOKENS_ON_SIGNOUT": "true",
  "REACT_APP_SITE_INTERNAL_USER_ROLE": "site-internal-user",
  "REACT_APP_SITE_EXTERNAL_USER_ROLE": "site-external-user",
  "REACT_APP_SITE_REGISTRAR_USER_ROLE": "site-registrar",
  // SRS-1828: shared platform navigation for staff, and the CATS and SITE base URLs it links to
  "REACT_APP_PLATFORM_NAV": "false",
  "REACT_APP_CATS_URL": "http://localhost:3000",
  "REACT_APP_SITE_URL": "http://localhost:4000",
  "REACT_APP_CATS_INTERNAL_USER_ROLE": "site-internal-user"
};

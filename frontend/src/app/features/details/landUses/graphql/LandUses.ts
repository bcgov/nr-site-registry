import gql from 'graphql-tag';

export const getLandHistoriesForSiteQuery = gql`
  query getLandHistoriesForSite(
    $siteId: String!
    $searchTerm: String
    $sortDirection: String
    $pending: Boolean
  ) {
    getLandHistoriesForSite(
      siteId: $siteId
      searchTerm: $searchTerm
      sortDirection: $sortDirection
      pending: $pending
    ) {
      message
      httpStatusCode
      success
      timestamp
      data {
        guid
        siteId
        lutCode
        note
        siteProfile
        profileDateReceived
        whenCreated
        srAction
        srValue
        landUse {
          code
          description
        }
      }
    }
  }
`;

export const getLandUseCodesQuery = gql`
  query getLandUseCodes {
    getLandUseCodes {
      data {
        description
        code
      }
    }
  }
`;

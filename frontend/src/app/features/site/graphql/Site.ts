import gql from 'graphql-tag';

export const graphQlSiteQuery = () => {
  return gql`
    query searchSites(
      $searchParam: String!
      $page: Int!
      $pageSize: Int!
      $sortBy: SiteSortBy
      $sortByDir: SortByDirection
      $filters: SiteFilters!
    ) {
      searchSites(
        searchParam: $searchParam
        page: $page
        pageSize: $pageSize
        sortBy: $sortBy
        sortByDir: $sortByDir
        filters: $filters
      ) {
        sites {
          id
          addrLine_1
          addrLine_2
          addrLine_3
          city
          srStatus
          siteRiskCode
          generalDescription
          commonName
          latdeg
          latDegrees
          latMinutes
          latSeconds
          longdeg
          longDegrees
          longMinutes
          longSeconds
          latlongReliabilityFlag
          whoCreated
          whenCreated
          whenCreated
          consultantSubmitted
        }
        count
        page
        pageSize
      }
    }
  `;
};

export const graphQlSiteQueryForAuthenticatedUsers = (filter: {}) => {
  const filterConditions = filter && Object.keys(filter);
  let fieldsString = '';
  let fieldsArgString = '';
  let selectedInput = '';

  // Dynamically generate the fields part of the query
  if (filterConditions) {
    fieldsString = filterConditions
      .map((field) => `${field}: $${field}`)
      .join(', ');
    fieldsArgString = filterConditions
      .map((field) => `$${field}: String`)
      .join(', ');
  }

  return gql`
query searchSitesForAuthenticatedUsers($searchParam: String!,  $page: Int!, $pageSize: Int!, ${fieldsArgString}){ 
    searchSitesForAuthenticatedUsers(searchParam: $searchParam, , page: $page, pageSize: $pageSize, ${fieldsString}) {
       sites
       {
        id
        addrLine_1
        addrLine_2
        addrLine_3
        city
        srStatus
        siteRiskCode
        generalDescription
        commonName
        latdeg
        latDegrees
        latMinutes
        latSeconds
        longdeg
        longDegrees
        longMinutes
        longSeconds
        latlongReliabilityFlag
        whoCreated
        whenCreated
        whenCreated
        consultantSubmitted
        addrType
       }
       count
       page
       pageSize
    }
  }
`;
};

export const graphqlSiteDetailsQuery = () => {
  return gql`
    query findSiteBySiteId($siteId: String!) {
      findSiteBySiteId(siteId: $siteId) {
        data {
          id
          commonName
          addrLine_1
          addrLine_2
          addrLine_3
          addrLine_4
          longDegrees
          longMinutes
          longSeconds
          latDegrees
          latMinutes
          latSeconds
          latdeg
          longdeg
          city
          provState
          postalCode
          generalDescription
          siteRiskCode
          whenCreated
          whenUpdated
          srAction
          addrType
          bcerCode
          bcerCode2 {
            description
          }
          siteRegistry {
            initApprovalDate
            lastApprovalDate
          }
        }
        httpStatusCode
      }
    }
  `;
};

export const graphqlSiteDetailsQueryForLoggedIn = () => {
  return gql`
    query findSiteBySiteIdLoggedInUser($siteId: String!, $pending: Boolean) {
      findSiteBySiteIdLoggedInUser(siteId: $siteId, pending: $pending) {
        data {
          id
          commonName
          addrLine_1
          addrLine_2
          addrLine_3
          addrLine_4
          longDegrees
          longMinutes
          longSeconds
          latDegrees
          latMinutes
          latSeconds
          latdeg
          longdeg
          city
          provState
          postalCode
          generalDescription
          siteRiskCode
          whenCreated
          whenUpdated
          srAction
          addrType
          bcerCode
          bcerCode2 {
            description
          }
          siteRegistry {
            initApprovalDate
            lastApprovalDate
          }
        }
        httpStatusCode
      }
    }
  `;
};

export const getPendingSiteForSRApprovalQL = () => {
  return gql`
    query getPendingSiteForSRApproval(
      $searchParam: SearchParams
      $page: String!
      $pageSize: String!
      $sortBy: SiteSortBy
      $sortByDir: SortByDirection
    ) {
      getPendingSiteForSRApproval(
        searchParam: $searchParam
        page: $page
        pageSize: $pageSize
        sortBy: $sortBy
        sortByDir: $sortByDir
      ) {
        httpStatusCode
        message
        data {
          totalRecords
          data {
            id
            changes
            siteId
            whoUpdated
            whenUpdated
            address
          }
        }
      }
    }
  `;
};

export const bulkAproveRejectChangesQL = () => gql`
  mutation bulkAproveRejectChanges(
    $approveRejectDTO: BulkApproveRejectChangesDTO!
  ) {
    bulkAproveRejectChanges(approveRejectDTO: $approveRejectDTO) {
      httpStatusCode
      success
    }
  }
`;

export const getSiteInsightsQL = () => gql`
  query getSiteInsights($siteId: String!, $pending: Boolean) {
    getSiteInsights(siteId: $siteId, pending: $pending) {
      data {
        eventCount
        eventParticCount
        landHistoryCount
        siteDocCount
        siteSubdivCount
        siteAssocCount
        siteParticsCount
      }
    }
  }
`;

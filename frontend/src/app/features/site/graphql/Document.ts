import gql from 'graphql-tag';

export const graphQLSiteDocumentsBySiteId = () => {
  return gql`
    query getSiteDocumentsBySiteId($siteId: String!, $pending: Boolean) {
      getSiteDocumentsBySiteId(siteId: $siteId, pending: $pending) {
        httpStatusCode
        success
        message
        timestamp
        data {
          id
          docParticId
          siteId
          psnorgId
          submissionDate
          documentDate
          title
          displayName
          organizationName
          location
          dprCode
          roleDescription
          documentParticipants {
            docParticId
            psnorgId
            displayName
            organizationName
            location
            dprCode
            roleDescription
            srAction
            srValue
          }
          bucketId
          objectId
          srAction
          whenCreated
          whenUpdated
        }
      }
    }
  `;
};

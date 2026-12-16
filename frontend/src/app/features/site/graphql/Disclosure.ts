import gql from 'graphql-tag';

export const graphQLSiteDisclosureBySiteId = () => {
  return gql`
    query getSiteDisclosureBySiteId($siteId: String!, $pending: Boolean) {
      getSiteDisclosureBySiteId(siteId: $siteId, pending: $pending) {
        httpStatusCode
        success
        message
        timestamp
        data {
          id
          siteId
          dateCompleted
          rwmDateDecision
          localAuthDateRecd
          localAuthDateSubmitted
          localAuthDateForwarded
          rwmDateReceived
          siteRegDateEntered
          siteRegDateRecd
          govDocumentsComment
          siteDisclosureComment
          plannedActivityComment
          comments
          srAction
          whenCreated
          whenUpdated
          localAuthName
          localAuthAgency
          localAuthAddress1
          localAuthEmail
          localAuthPhoneAreaCode
          localAuthPhoneNo
          localAuthFaxAreaCode
          localAuthFaxNo
          rwmPhoneAreaCode
          rwmPhoneNo
          rwmFaxAreaCode
          rwmFaxNo
          completorParticId
          contactParticId
          siteRegParticId
          rwmParticId
          latDegrees
          latMinutes
          latSeconds
          longDegrees
          longMinutes
          longSeconds
          localAuthorityName
          localAuthorityAgency
          localAuthorityAddress
          localAuthorityEmail
          localAuthorityPhone
          localAuthorityFax
          siteRegistrarName
          regionalWasteManagerName
          regionalWasteManagerPhone
          regionalWasteManagerFax
          completorName
          contactName
          siteAddress
          siteCity
          sitePostalCode
          latitude
          longitude
          pids
          historicalQuestionsApply
          owners {
            spId
            name
            companyContact
            authorizedAgent
          }
          questionGroups {
            categoryId
            category
            questions {
              questionId
              question
              response
            }
          }
          siteProfileSchedule2Refs {
            id
            schedule2ReferenceCode
            srAction
            srValue
          }
        }
      }
    }
  `;
};

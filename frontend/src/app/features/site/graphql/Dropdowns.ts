import gql from 'graphql-tag';

export const graphQLParticipantRoleCd = () => {
  return gql`
    query getParticipantRoleCd {
      getParticipantRoleCd {
        httpStatusCode
        success
        message
        timestamp
        data {
          key
          value
        }
      }
    }
  `;
};

export const graphQLPeopleOrgsCd = () => {
  return gql`
    query getPeopleOrgsCd($searchParam: String, $entityType: String) {
      getPeopleOrgsCd(searchParam: $searchParam, entityType: $entityType) {
        httpStatusCode
        success
        message
        timestamp
        data {
          key
          value
          metaData
        }
      }
    }
  `;
};

export const graphQLNotationClassCd = () => {
  return gql`
    query getNotationClassCd {
      getNotationClassCd {
        httpStatusCode
        success
        message
        timestamp
        data {
          key
          value
        }
      }
    }
  `;
};

export const graphQLNotationParticipantRoleCd = () => {
  return gql`
    query getNotationParticipantRoleCd {
      getNotationParticipantRoleCd {
        httpStatusCode
        success
        message
        timestamp
        data {
          key
          value
        }
      }
    }
  `;
};

export const graphQLDocumentParticipantRoleCd = () => {
  return gql`
    query getDocumentParticipantRoleCd {
      getDocumentParticipantRoleCd {
        httpStatusCode
        success
        message
        timestamp
        data {
          key
          value
        }
      }
    }
  `;
};

export const graphQLNotationTypeCd = () => {
  return gql`
    query getNotationTypeCd {
      getNotationTypeCd {
        httpStatusCode
        success
        message
        timestamp
        data {
          metaData
          dropdownDto {
            key
            value
          }
        }
      }
    }
  `;
};

export const getIDIRUserListForDropDownQL = () => {
  return gql`
    query getIDIRUserListForDropDown {
      getIDIRUserListForDropDown {
        httpStatusCode
        success
        message
        timestamp
        data {
          key
          value
        }
      }
    }
  `;
};

export const graphQLSiteRiskCd = () => {
  return gql`
    query getSiteRiskCd {
      getSiteRiskCd {
        httpStatusCode
        success
        message
        timestamp
        data {
          key
          value
        }
      }
    }
  `;
};
export const graphQLBCeRegionCd = () => {
  return gql`
    query getBCeRegionCd {
      getBCeRegionCd {
        httpStatusCode
        success
        message
        timestamp
        data {
          key
          value
        }
      }
    }
  `;
};

export const graphQLSiteStatusCd = () => {
  return gql`
    query getSiteStatusCd {
      getSiteStatusCd {
        httpStatusCode
        success
        message
        timestamp
        data {
          key
          value
        }
      }
    }
  `;
};

export const graphQLSchedule2Ref = () => {
  return gql`
    query getSchedule2Ref {
      getSchedule2Ref {
        message
        httpStatusCode
        success
        timestamp
        data {
          key
          value
          metaData
        }
      }
    }
  `;
};

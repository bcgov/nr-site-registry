type DocumentAuthor = {
  docParticId?: string;
  psnorgId?: string;
  displayName?: string;
  organizationName?: string;
  srAction?: string;
  srValue?: boolean;
};

type ParticipantRole = {
  particRoleId?: string;
  prCode?: string;
  description?: string;
  srAction?: string;
  srValue?: boolean;
};

export const formatDocumentAuthors = (document: {
  displayName?: string;
  authorNames?: string;
  authors?: DocumentAuthor[];
}): string => {
  if (document?.authorNames?.trim()) {
    return document.authorNames;
  }
  const authorNames = (document?.authors ?? [])
    .map((author) => author.displayName)
    .filter((name) => name?.trim());
  if (authorNames.length > 0) {
    return authorNames.join(', ');
  }
  return document?.displayName ?? '';
};

export const formatParticipantRoles = (participant: {
  description?: string;
  roleDescriptions?: string;
  roles?: ParticipantRole[];
}): string => {
  if (participant?.roleDescriptions?.trim()) {
    return participant.roleDescriptions;
  }
  const roleNames = (participant?.roles ?? [])
    .map((role) => role.description || role.prCode)
    .filter((name) => name?.trim());
  if (roleNames.length > 0) {
    return roleNames.join(', ');
  }
  return participant?.description ?? '';
};

export const flattenDocumentsForSave = (documents: any[] = []) => {
  return documents.flatMap((document) => {
    const authors: DocumentAuthor[] = document?.authors ?? [];
    if (authors.length === 0) {
      const {
        authors: _authors,
        authorNames: _authorNames,
        ...rest
      } = document ?? {};
      return [rest];
    }

    return authors.map((author) => {
      const isPrimaryAuthor = author.docParticId === document.docParticId;
      const {
        authors: _authors,
        authorNames: _authorNames,
        ...rest
      } = document;
      return {
        ...rest,
        docParticId: author.docParticId,
        psnorgId: isPrimaryAuthor ? document.psnorgId : author.psnorgId,
        displayName: author.displayName,
        organizationName: isPrimaryAuthor
          ? document.organizationName
          : author.organizationName,
      };
    });
  });
};

export const flattenParticipantsForSave = (participants: any[] = []) => {
  return participants.flatMap((participant) => {
    const roles: ParticipantRole[] = participant?.roles ?? [];
    if (roles.length === 0) {
      const {
        roles: _roles,
        roleDescriptions: _roleDescriptions,
        ...rest
      } = participant ?? {};
      return [rest];
    }

    return roles.map((role) => {
      const isPrimaryRole = role.particRoleId === participant.particRoleId;
      const {
        roles: _roles,
        roleDescriptions: _roleDescriptions,
        ...rest
      } = participant;
      return {
        ...rest,
        particRoleId: role.particRoleId,
        prCode: isPrimaryRole ? participant.prCode : role.prCode,
        description: isPrimaryRole ? participant.description : role.description,
        srAction: role.srAction ?? participant.srAction,
        srValue: role.srValue ?? participant.srValue,
      };
    });
  });
};

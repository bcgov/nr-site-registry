const PLACEHOLDER_VALUES = new Set([
  '/A',
  'N.A',
  'N.A.',
  'NA/',
  'N/A',
  'N\\A',
  'NA',
  'UNKNOWN',
]);

const PUBLIC_SR_ACTION = 'public';

export type DisclosureQuestionSource = {
  id: string;
  description: string;
  sequenceNo: string | number;
  effectiveDate: Date | string;
  expiryDate: Date | string | null;
  categoryId: string;
  categoryDescription: string;
  categorySequence: string | number;
};

export type DisclosureAnswerSource = {
  questionId: string;
};

export type DisclosureParticipantSource = {
  id: string;
  displayName: string | null;
  srAction: string | null;
};

export type DisclosureOwnerSource = {
  spId: string;
  ownerCompanyContact: string | null;
  agentAuthorizedInd: string | null;
};

export type DisclosureSubdivisionSource = {
  pid: string | null;
  srAction: string | null;
};

export type DisclosureProfileSource = {
  dateCompleted: Date | string;
  localAuthName?: string | null;
  localAuthAgency?: string | null;
  localAuthAddress1?: string | null;
  localAuthAddress2?: string | null;
  localAuthEmail?: string | null;
  localAuthPhoneAreaCode?: string | null;
  localAuthPhoneNo?: string | null;
  localAuthFaxAreaCode?: string | null;
  localAuthFaxNo?: string | null;
  rwmPhoneAreaCode?: string | null;
  rwmPhoneNo?: string | null;
  rwmFaxAreaCode?: string | null;
  rwmFaxNo?: string | null;
  siteAddress?: string | null;
  siteCity?: string | null;
  sitePostalCode?: string | null;
  latDegrees?: number | string | null;
  latMinutes?: number | string | null;
  latSeconds?: number | string | null;
  longDegrees?: number | string | null;
  longMinutes?: number | string | null;
  longSeconds?: number | string | null;
  comments?: string | null;
  plannedActivityComment?: string | null;
  siteDisclosureComment?: string | null;
  govDocumentsComment?: string | null;
  completorParticId?: string | null;
  contactParticId?: string | null;
  rwmParticId?: string | null;
  siteRegParticId?: string | null;
};

export type DisclosureQuestionView = {
  questionId: string;
  question: string;
  response: 'Yes' | '';
};

export type DisclosureQuestionGroupView = {
  categoryId: string;
  category: string;
  questions: DisclosureQuestionView[];
};

export type DisclosureOwnerView = {
  spId: string;
  name: string | null;
  companyContact: string | null;
  authorizedAgent: boolean;
};

export type PublicDisclosureView = {
  localAuthorityName: string | null;
  localAuthorityAgency: string | null;
  localAuthorityAddress: string | null;
  localAuthorityEmail: string | null;
  localAuthorityPhone: string | null;
  localAuthorityFax: string | null;
  siteRegistrarName: string | null;
  regionalWasteManagerName: string | null;
  regionalWasteManagerPhone: string | null;
  regionalWasteManagerFax: string | null;
  completorName: string | null;
  contactName: string | null;
  owners: DisclosureOwnerView[];
  siteAddress: string | null;
  siteCity: string | null;
  sitePostalCode: string | null;
  latitude: string | null;
  longitude: string | null;
  pids: string[];
  comments: string | null;
  plannedActivityComment: string | null;
  siteDisclosureComment: string | null;
  govDocumentsComment: string | null;
  questionGroups: DisclosureQuestionGroupView[];
  historicalQuestionsApply: boolean;
};

export type BuildPublicDisclosureInput = {
  profile: DisclosureProfileSource;
  questions: DisclosureQuestionSource[];
  answers: DisclosureAnswerSource[];
  owners: DisclosureOwnerSource[];
  participants: DisclosureParticipantSource[];
  subdivisions: DisclosureSubdivisionSource[];
};

export function blankDisclosureText(
  value: string | null | undefined,
): string | null {
  if (typeof value !== 'string') {
    return null;
  }
  const trimmed = value.trim();
  if (!trimmed || PLACEHOLDER_VALUES.has(trimmed.toUpperCase())) {
    return null;
  }
  return trimmed;
}

export function buildPublicDisclosure(
  input: BuildPublicDisclosureInput,
): PublicDisclosureView {
  const profile = input.profile;
  const questionGroups = buildQuestionGroups(
    profile.dateCompleted,
    input.questions,
    input.answers,
  );

  return {
    localAuthorityName: blankDisclosureText(profile.localAuthName),
    localAuthorityAgency: blankDisclosureText(profile.localAuthAgency),
    localAuthorityAddress: joinLines(
      profile.localAuthAddress1,
      profile.localAuthAddress2,
    ),
    localAuthorityEmail: blankDisclosureText(profile.localAuthEmail),
    localAuthorityPhone: formatPhone(
      profile.localAuthPhoneAreaCode,
      profile.localAuthPhoneNo,
    ),
    localAuthorityFax: formatPhone(
      profile.localAuthFaxAreaCode,
      profile.localAuthFaxNo,
    ),
    siteRegistrarName: publicName(input.participants, profile.siteRegParticId),
    regionalWasteManagerName: publicName(
      input.participants,
      profile.rwmParticId,
    ),
    regionalWasteManagerPhone: formatPhone(
      profile.rwmPhoneAreaCode,
      profile.rwmPhoneNo,
    ),
    regionalWasteManagerFax: formatPhone(
      profile.rwmFaxAreaCode,
      profile.rwmFaxNo,
    ),
    completorName: publicName(input.participants, profile.completorParticId),
    contactName: publicName(input.participants, profile.contactParticId),
    owners: buildOwners(input.owners, input.participants),
    siteAddress: blankDisclosureText(profile.siteAddress),
    siteCity: blankDisclosureText(profile.siteCity),
    sitePostalCode: blankDisclosureText(profile.sitePostalCode),
    latitude: formatCoordinate(
      profile.latDegrees,
      profile.latMinutes,
      profile.latSeconds,
    ),
    longitude: formatCoordinate(
      profile.longDegrees,
      profile.longMinutes,
      profile.longSeconds,
    ),
    pids: formatPids(input.subdivisions),
    comments: blankDisclosureText(profile.comments),
    plannedActivityComment: blankDisclosureText(profile.plannedActivityComment),
    siteDisclosureComment: blankDisclosureText(profile.siteDisclosureComment),
    govDocumentsComment: blankDisclosureText(profile.govDocumentsComment),
    questionGroups,
    historicalQuestionsApply: questionGroups.length > 0,
  };
}

function buildQuestionGroups(
  dateCompleted: Date | string,
  questions: DisclosureQuestionSource[],
  answers: DisclosureAnswerSource[],
): DisclosureQuestionGroupView[] {
  const completedAt = new Date(dateCompleted).getTime();
  const answered = new Set(answers.map((answer) => String(answer.questionId)));
  const applicable = questions
    .filter((question) => questionApplies(completedAt, question))
    .sort(compareQuestions);

  const groups: Array<DisclosureQuestionGroupView & { categoryId: string }> =
    [];
  for (const question of applicable) {
    const view: DisclosureQuestionView = {
      questionId: String(question.id),
      question: question.description,
      response: answered.has(String(question.id)) ? 'Yes' : '',
    };
    const current = groups[groups.length - 1];
    if (current && current.categoryId === question.categoryId) {
      current.questions.push(view);
    } else {
      groups.push({
        categoryId: question.categoryId,
        category: question.categoryDescription,
        questions: [view],
      });
    }
  }
  return groups.map(({ categoryId, category, questions: grouped }) => ({
    categoryId,
    category,
    questions: grouped,
  }));
}

function questionApplies(
  completedAt: number,
  question: DisclosureQuestionSource,
): boolean {
  const effectiveAt = new Date(question.effectiveDate).getTime();
  if (Number.isNaN(completedAt) || completedAt < effectiveAt) {
    return false;
  }
  if (question.expiryDate == null) {
    return true;
  }
  return completedAt <= new Date(question.expiryDate).getTime();
}

function compareQuestions(
  left: DisclosureQuestionSource,
  right: DisclosureQuestionSource,
): number {
  const categoryOrder =
    sequenceValue(left.categorySequence) -
    sequenceValue(right.categorySequence);
  if (categoryOrder !== 0) {
    return categoryOrder;
  }
  const categoryIdOrder = left.categoryId.localeCompare(right.categoryId);
  if (categoryIdOrder !== 0) {
    return categoryIdOrder;
  }
  return sequenceValue(left.sequenceNo) - sequenceValue(right.sequenceNo);
}

function sequenceValue(value: string | number): number {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : 0;
}

function publicName(
  participants: DisclosureParticipantSource[],
  particId: string | null | undefined,
): string | null {
  if (particId == null || particId === '') {
    return null;
  }
  const match = participants.find(
    (participant) => String(participant.id) === String(particId),
  );
  if (!match || match.srAction !== PUBLIC_SR_ACTION) {
    return null;
  }
  return blankDisclosureText(match.displayName);
}

function buildOwners(
  owners: DisclosureOwnerSource[],
  participants: DisclosureParticipantSource[],
): DisclosureOwnerView[] {
  return owners.flatMap((owner) => {
    const view: DisclosureOwnerView = {
      spId: String(owner.spId),
      name: publicName(participants, owner.spId),
      companyContact: blankDisclosureText(owner.ownerCompanyContact),
      authorizedAgent: owner.agentAuthorizedInd?.trim().toUpperCase() === 'Y',
    };
    if (!view.name && !view.companyContact && !view.authorizedAgent) {
      return [];
    }
    return [view];
  });
}

function formatPids(subdivisions: DisclosureSubdivisionSource[]): string[] {
  const digits = new Set<string>();
  for (const subdivision of subdivisions) {
    if (subdivision.srAction !== PUBLIC_SR_ACTION || subdivision.pid == null) {
      continue;
    }
    const pid = pidDigits(subdivision.pid);
    if (pid) {
      digits.add(pid);
    }
  }
  return [...digits]
    .sort((left, right) => left.localeCompare(right))
    .map(hyphenatePid);
}

function pidDigits(raw: string): string | null {
  const trimmed = blankDisclosureText(raw);
  if (!trimmed) {
    return null;
  }
  const digits = trimmed.replace(/\D/g, '');
  if (!digits) {
    return null;
  }
  return digits.padStart(9, '0');
}

function hyphenatePid(digits: string): string {
  if (digits.length !== 9) {
    return digits;
  }
  return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
}

function formatPhone(
  areaCode: string | null | undefined,
  number: string | null | undefined,
): string | null {
  const area = blankDisclosureText(areaCode);
  const local = blankDisclosureText(number);
  if (!area || !local) {
    return null;
  }
  if (area.length === 3 && local.length === 7) {
    return `(${area}) ${local.slice(0, 3)}-${local.slice(3)}`;
  }
  return `${area} ${local}`;
}

function formatCoordinate(
  degrees: number | string | null | undefined,
  minutes: number | string | null | undefined,
  seconds: number | string | null | undefined,
): string | null {
  const parts: string[] = [];
  const degreeText = coordinatePart(degrees);
  const minuteText = coordinatePart(minutes);
  const secondText = coordinateSeconds(seconds);
  if (degreeText !== null) {
    parts.push(`${degreeText}°`);
  }
  if (minuteText !== null) {
    parts.push(`${minuteText}'`);
  }
  if (secondText !== null) {
    parts.push(`${secondText}"`);
  }
  return parts.length ? parts.join(' ') : null;
}

function coordinatePart(
  value: number | string | null | undefined,
): string | null {
  const numeric = finiteNumber(value);
  if (numeric === null) {
    return null;
  }
  return String(numeric);
}

function coordinateSeconds(
  value: number | string | null | undefined,
): string | null {
  const numeric = finiteNumber(value);
  if (numeric === null) {
    return null;
  }
  return numeric.toFixed(2);
}

function finiteNumber(
  value: number | string | null | undefined,
): number | null {
  if (value == null || value === '') {
    return null;
  }
  if (typeof value === 'string' && !blankDisclosureText(value)) {
    return null;
  }
  const numeric = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(numeric) ? numeric : null;
}

function joinLines(
  first: string | null | undefined,
  second: string | null | undefined,
): string | null {
  const lines = [
    blankDisclosureText(first),
    blankDisclosureText(second),
  ].filter((line): line is string => line !== null);
  return lines.length ? lines.join(', ') : null;
}

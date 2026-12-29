import {
  buildPublicDisclosure,
  DisclosureProfileSource,
} from './publicDisclosure';

const completed = new Date('2020-06-15T00:00:00.000Z');

const soilQuestion = {
  id: '10',
  description: 'Was soil tested?',
  sequenceNo: '2',
  effectiveDate: new Date('2010-01-01T00:00:00.000Z'),
  expiryDate: new Date('2021-01-31T00:00:00.000Z'),
  categoryId: '1',
  categoryDescription: 'Soil',
  categorySequence: '2',
};

const vapourQuestion = {
  id: '11',
  description: 'Was vapour tested?',
  sequenceNo: '1',
  effectiveDate: new Date('2010-01-01T00:00:00.000Z'),
  expiryDate: null,
  categoryId: '1',
  categoryDescription: 'Soil',
  categorySequence: '2',
  parentId: '10',
};

const waterQuestion = {
  id: '20',
  description: 'Was water tested?',
  sequenceNo: '1',
  effectiveDate: new Date('2010-01-01T00:00:00.000Z'),
  expiryDate: null,
  categoryId: '2',
  categoryDescription: 'Water',
  categorySequence: '1',
};

const laterFormQuestion = {
  id: '30',
  description: 'Is this a post-2021 question?',
  sequenceNo: '1',
  effectiveDate: new Date('2021-02-01T00:00:00.000Z'),
  expiryDate: null,
  categoryId: '3',
  categoryDescription: 'Later',
  categorySequence: '3',
};

const profile = (): DisclosureProfileSource => ({
  dateCompleted: completed,
  localAuthName: 'Maple Ridge',
  localAuthAgency: 'N/A',
  localAuthAddress1: '100 Main St',
  localAuthAddress2: '  ',
  localAuthEmail: 'planning@example.com',
  localAuthPhoneAreaCode: '604',
  localAuthPhoneNo: '5551212',
  localAuthFaxAreaCode: '604',
  localAuthFaxNo: null,
  rwmPhoneAreaCode: '250',
  rwmPhoneNo: '5559999',
  rwmFaxAreaCode: 'UNKNOWN',
  rwmFaxNo: '5550000',
  siteAddress: '10 Industrial Way',
  siteCity: 'Maple Ridge',
  sitePostalCode: 'V2X 1A1',
  latDegrees: 49,
  latMinutes: 15,
  latSeconds: '30',
  longDegrees: 0,
  longMinutes: 0,
  longSeconds: '0',
  comments: 'See file.',
  plannedActivityComment: 'N/A',
  siteDisclosureComment: 'City records.',
  govDocumentsComment: null,
  completorParticId: '501',
  contactParticId: '502',
  rwmParticId: '503',
  siteRegParticId: '504',
});

describe('buildPublicDisclosure', () => {
  it('keeps every applicable question and marks stored answers as Yes', () => {
    const result = buildPublicDisclosure({
      profile: profile(),
      questions: [
        soilQuestion,
        vapourQuestion,
        waterQuestion,
        laterFormQuestion,
      ],
      answers: [{ questionId: '10' }],
      owners: [],
      participants: [],
      subdivisions: [],
    });

    expect(result.historicalQuestionsApply).toBe(true);
    expect(result.questionGroups).toEqual([
      {
        categoryId: '2',
        category: 'Water',
        questions: [
          {
            questionId: '20',
            question: 'Was water tested?',
            response: '',
          },
        ],
      },
      {
        categoryId: '1',
        category: 'Soil',
        questions: [
          {
            questionId: '11',
            question: 'Was vapour tested?',
            response: '',
          },
          {
            questionId: '10',
            question: 'Was soil tested?',
            response: 'Yes',
          },
        ],
      },
    ]);
  });

  it('omits questions that were not on the form for that completion date', () => {
    const result = buildPublicDisclosure({
      profile: {
        ...profile(),
        dateCompleted: new Date('2022-03-01T00:00:00.000Z'),
      },
      questions: [soilQuestion, laterFormQuestion],
      answers: [{ questionId: '10' }],
      owners: [],
      participants: [],
      subdivisions: [],
    });

    expect(result.questionGroups).toEqual([
      {
        categoryId: '3',
        category: 'Later',
        questions: [
          {
            questionId: '30',
            question: 'Is this a post-2021 question?',
            response: '',
          },
        ],
      },
    ]);
    expect(result.historicalQuestionsApply).toBe(true);
  });

  it('reports that the historical question set does not apply when no question is in the window', () => {
    const result = buildPublicDisclosure({
      profile: {
        ...profile(),
        dateCompleted: new Date('2001-01-01T00:00:00.000Z'),
      },
      questions: [soilQuestion],
      answers: [],
      owners: [],
      participants: [],
      subdivisions: [],
    });

    expect(result.historicalQuestionsApply).toBe(false);
    expect(result.questionGroups).toEqual([]);
  });

  it('keeps public names and drops ids that are pending or missing', () => {
    const result = buildPublicDisclosure({
      profile: profile(),
      questions: [],
      answers: [],
      owners: [
        {
          spId: '601',
          ownerCompanyContact: 'Ada Lovelace',
          agentAuthorizedInd: 'Y',
        },
        {
          spId: '602',
          ownerCompanyContact: 'N/A',
          agentAuthorizedInd: 'N',
        },
      ],
      participants: [
        { id: '501', displayName: 'Pat Completor', srAction: 'public' },
        { id: '502', displayName: 'Pending Contact', srAction: 'pending' },
        { id: '503', displayName: 'Riley Manager', srAction: 'public' },
        { id: '601', displayName: 'Owner Co', srAction: 'public' },
        { id: '602', displayName: 'Hidden Owner', srAction: 'pending' },
      ],
      subdivisions: [],
    });

    expect(result.completorName).toBe('Pat Completor');
    expect(result.contactName).toBeNull();
    expect(result.regionalWasteManagerName).toBe('Riley Manager');
    expect(result.siteRegistrarName).toBeNull();
    expect(result.owners).toEqual([
      {
        spId: '601',
        name: 'Owner Co',
        companyContact: 'Ada Lovelace',
        authorizedAgent: true,
      },
    ]);
  });

  it('formats populated contact, location, and PID values and omits placeholders', () => {
    const result = buildPublicDisclosure({
      profile: profile(),
      questions: [],
      answers: [],
      owners: [],
      participants: [],
      subdivisions: [
        { pid: '123', srAction: 'public' },
        { pid: '000000123', srAction: 'public' },
        { pid: '10', srAction: 'public' },
        { pid: '555', srAction: 'pending' },
        { pid: null, srAction: 'public' },
        { pid: 'N/A', srAction: 'public' },
      ],
    });

    expect(result.localAuthorityName).toBe('Maple Ridge');
    expect(result.localAuthorityAgency).toBeNull();
    expect(result.localAuthorityAddress).toBe('100 Main St');
    expect(result.localAuthorityPhone).toBe('(604) 555-1212');
    expect(result.localAuthorityFax).toBeNull();
    expect(result.regionalWasteManagerPhone).toBe('(250) 555-9999');
    expect(result.regionalWasteManagerFax).toBeNull();
    expect(result.latitude).toBe('49° 15\' 30.00"');
    expect(result.longitude).toBe('0° 0\' 0.00"');
    expect(result.comments).toBe('See file.');
    expect(result.plannedActivityComment).toBeNull();
    expect(result.siteDisclosureComment).toBe('City records.');
    expect(result.pids).toEqual(['000-000-010', '000-000-123']);
  });
});

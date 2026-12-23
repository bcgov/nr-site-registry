import { GetNotationConfig } from './NotationsConfig';

const fieldNames = (rows: { graphQLPropertyName?: string }[][]) =>
  rows.flat().map((field) => field.graphQLPropertyName);

describe('GetNotationConfig', () => {
  const config = GetNotationConfig();

  it('shows Requirement Received Date on internal, edit, and external notation forms', () => {
    expect(fieldNames(config.notationFormRowsInternal)).toContain(
      'requirementReceivedDate',
    );
    expect(fieldNames(config.notationFormRowEditMode)).toContain(
      'requirementReceivedDate',
    );
    expect(fieldNames(config.notationFormRowExternal)).toContain(
      'requirementReceivedDate',
    );
  });

  it('allows Required Actions up to the conditions_text length of 2000', () => {
    const editRequiredActions = config.notationFormRowEditMode
      .flat()
      .find((field) => field.graphQLPropertyName === 'requiredAction');

    expect(editRequiredActions?.validation?.maxLength).toBe(2000);
  });
});

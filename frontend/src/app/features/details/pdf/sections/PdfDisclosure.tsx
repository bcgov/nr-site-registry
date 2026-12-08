import React from 'react';
import { View, Text } from '@react-pdf/renderer';
import PdfField from '../components/PdfField';
import PdfSection from '../components/PdfSection';
import PdfTable, { PdfTableColumn } from '../components/PdfTable';
import { formatDate } from '../../../../helpers/utility';
import { pdfStyles } from '../PdfStyles';
import {
  DISCLOSURE_REPORT_DISCLAIMER,
  displayText,
  disclosureDateFields,
  officialFields,
  populatedFields,
  sectionOneFields,
  sectionTwoFields,
} from '../../disclosure/disclosureDisplay';

interface Schedule2Ref {
  id?: string;
  schedule2ReferenceCode?: string | null;
  description?: string | null;
}

interface QuestionGroup {
  categoryId?: string | null;
  category?: string | null;
  questions?: Array<{
    question?: string | null;
    response?: string | null;
  }> | null;
}

interface DisclosureOwner {
  name?: string | null;
  companyContact?: string | null;
  authorizedAgent?: boolean | null;
}

interface DisclosureItem {
  id?: string;
  plannedActivityComment?: string | null;
  siteDisclosureComment?: string | null;
  govDocumentsComment?: string | null;
  comments?: string | null;
  pids?: string[] | null;
  owners?: DisclosureOwner[] | null;
  questionGroups?: QuestionGroup[] | null;
  historicalQuestionsApply?: boolean | null;
  siteProfileSchedule2Refs?: Schedule2Ref[] | null;
  [key: string]: unknown;
}

interface PdfDisclosureProps {
  disclosure: DisclosureItem[] | DisclosureItem | null | undefined;
}

const schedule2Columns: PdfTableColumn[] = [
  {
    label: 'Schedule 2 Reference',
    width: '40%',
    getValue: (row) => row.schedule2ReferenceCode ?? null,
  },
  {
    label: 'Description',
    width: '60%',
    getValue: (row) => row.description ?? null,
  },
];

const commentFields = [
  {
    label:
      'Provide a brief summary of the planned activity and proposed land use at the site.',
    key: 'plannedActivityComment',
  },
  {
    label:
      'Indicate the information used to complete this site disclosure statement including a list of record searches completed.',
    key: 'siteDisclosureComment',
  },
  {
    label:
      'List any past or present government orders, permits, approvals, certificates or notifications pertaining to the environmental condition of the site.',
    key: 'govDocumentsComment',
  },
];

const PdfDisclosure: React.FC<PdfDisclosureProps> = ({ disclosure }) => {
  const disclosures: DisclosureItem[] = Array.isArray(disclosure)
    ? disclosure
    : disclosure && typeof disclosure === 'object'
      ? [disclosure as DisclosureItem]
      : [];
  const isEmpty = disclosures.length === 0;

  return (
    <PdfSection title="Site Disclosure" isEmpty={false}>
      <Text style={[pdfStyles.value, { marginBottom: 8 }]}>
        {DISCLOSURE_REPORT_DISCLAIMER}
      </Text>
      {isEmpty ? (
        <Text style={pdfStyles.noData}>
          No disclosure information recorded.
        </Text>
      ) : (
        disclosures.map((item: DisclosureItem, index: number) => (
          <View key={item.id ?? index} style={{ marginBottom: 15 }}>
            {disclosures.length > 1 && (
              <Text style={pdfStyles.subSectionTitle}>
                Disclosure Statement {index + 1}
              </Text>
            )}

            {disclosureDateFields.map((field) => {
              const value = item[field.key];
              if (value == null || value === '') {
                return null;
              }
              return (
                <PdfField
                  key={field.key}
                  label={field.label}
                  value={formatDate(value as string)}
                />
              );
            })}

            <LabeledFields
              title="Officials"
              item={item}
              fields={officialFields}
            />
            <OwnerBlock item={item} />
            <SiteInformation item={item} />

            {item.siteProfileSchedule2Refs &&
              item.siteProfileSchedule2Refs.length > 0 && (
                <View style={{ marginTop: 8 }}>
                  <Text style={pdfStyles.subSectionTitle}>
                    III Commercial and Industrial Purposes or Activities on Site
                  </Text>
                  <PdfTable
                    columns={schedule2Columns}
                    rows={item.siteProfileSchedule2Refs}
                    rowKey={(row, i) => row.id ?? String(i)}
                  />
                </View>
              )}

            <QuestionBlock item={item} />
            <CommentBlock item={item} />
          </View>
        ))
      )}
    </PdfSection>
  );
};

const LabeledFields = ({
  title,
  item,
  fields,
}: {
  title: string;
  item: DisclosureItem;
  fields: Array<{ key: string; label: string }>;
}) => {
  const populated = populatedFields(item, fields);
  if (populated.length === 0) {
    return null;
  }
  return (
    <View style={{ marginTop: 8 }}>
      <Text style={pdfStyles.subSectionTitle}>{title}</Text>
      {populated.map((field) => (
        <PdfField key={field.key} label={field.label} value={field.value} />
      ))}
    </View>
  );
};

const OwnerBlock = ({ item }: { item: DisclosureItem }) => {
  const names = populatedFields(item, sectionOneFields);
  const owners = item.owners ?? [];
  if (names.length === 0 && owners.length === 0) {
    return null;
  }
  return (
    <View style={{ marginTop: 8 }}>
      <Text style={pdfStyles.subSectionTitle}>I Site Owner and Contacts</Text>
      {owners.map((owner, index) => (
        <View key={`${owner.name ?? 'owner'}-${index}`}>
          {owner.name && <PdfField label="Owner" value={owner.name} />}
          {owner.companyContact && (
            <PdfField label="Company contact" value={owner.companyContact} />
          )}
          {owner.authorizedAgent && (
            <PdfField label="Authorized agent" value="Yes" />
          )}
        </View>
      ))}
      {names.map((field) => (
        <PdfField key={field.key} label={field.label} value={field.value} />
      ))}
    </View>
  );
};

const SiteInformation = ({ item }: { item: DisclosureItem }) => {
  const fields = populatedFields(item, sectionTwoFields);
  const pids = item.pids ?? [];
  if (fields.length === 0 && pids.length === 0) {
    return null;
  }
  return (
    <View style={{ marginTop: 8 }}>
      <Text style={pdfStyles.subSectionTitle}>II Site Information</Text>
      {fields.map((field) => (
        <PdfField key={field.key} label={field.label} value={field.value} />
      ))}
      {pids.length > 0 && <PdfField label="PIDs" value={pids.join(', ')} />}
    </View>
  );
};

const QuestionBlock = ({ item }: { item: DisclosureItem }) => {
  const groups = (item.questionGroups ?? [])
    .map((group) => ({
      ...group,
      questions: (group.questions ?? []).filter(
        (question) => question.response === 'Yes',
      ),
    }))
    .filter((group) => (group.questions?.length ?? 0) > 0);
  if (groups.length === 0) {
    return null;
  }
  return (
    <View style={{ marginTop: 8 }}>
      <Text style={pdfStyles.subSectionTitle}>Site Disclosure Questions</Text>
      {groups.map((group) => (
        <View
          key={group.categoryId ?? group.category ?? 'questions'}
          style={{ marginTop: 4 }}
        >
          <Text style={pdfStyles.label}>{group.category}</Text>
          {group.questions?.map((question, index) => (
            <PdfField
              key={`${question.question}-${index}`}
              label={question.question ?? ''}
              value={question.response ?? ''}
            />
          ))}
        </View>
      ))}
    </View>
  );
};

const CommentBlock = ({ item }: { item: DisclosureItem }) => {
  const comments = [
    ...commentFields.flatMap((field) => {
      const value = displayText(item[field.key]);
      if (!value) {
        return [];
      }
      return [{ label: field.label, value }];
    }),
    ...(displayText(item.comments)
      ? [{ label: 'Comments', value: displayText(item.comments) as string }]
      : []),
  ];
  if (comments.length === 0) {
    return null;
  }
  return (
    <View style={{ marginTop: 8 }}>
      <Text style={pdfStyles.subSectionTitle}>
        IV Additional Comments and Explanations
      </Text>
      {comments.map((comment) => (
        <View key={comment.label} style={{ marginTop: 4 }}>
          <Text style={[pdfStyles.label, { width: '100%' }]}>
            {comment.label}
          </Text>
          <Text style={pdfStyles.value}>{comment.value}</Text>
        </View>
      ))}
    </View>
  );
};

export default PdfDisclosure;

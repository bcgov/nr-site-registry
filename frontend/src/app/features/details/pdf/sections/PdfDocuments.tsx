import React from 'react';
import PdfSection from '../components/PdfSection';
import PdfTable, { PdfTableColumn } from '../components/PdfTable';
import { formatDate } from '../../../../helpers/utility';

const formatDocumentParticipants = (d: any): string => {
  if (
    Array.isArray(d.documentParticipants) &&
    d.documentParticipants.length > 0
  ) {
    return d.documentParticipants
      .map((p: any) => {
        const role = p.roleDescription || p.dprCode || '';
        const name = p.displayName || '';
        const roleSuffix = role ? ` (${role})` : '';
        const locationSuffix = p.location ? ` — ${p.location}` : '';
        return `${name}${roleSuffix}${locationSuffix}`.trim();
      })
      .filter(Boolean)
      .join('\n');
  }

  if (d.displayName) {
    const role = d.roleDescription || d.dprCode || '';
    return role ? `${d.displayName} (${role})` : d.displayName;
  }

  return '—';
};

const columns: PdfTableColumn[] = [
  { label: 'Title', width: '26%', getValue: (d) => d.title },
  {
    label: 'Participants & Roles',
    width: '42%',
    getValue: (d) => formatDocumentParticipants(d),
  },
  {
    label: 'Submission Date',
    width: '16%',
    getValue: (d) => formatDate(d.submissionDate ?? null),
  },
  {
    label: 'Document Date',
    width: '16%',
    getValue: (d) => formatDate(d.documentDate ?? null),
  },
];

interface PdfDocumentsProps {
  documents: any[];
}

const PdfDocuments: React.FC<PdfDocumentsProps> = ({ documents }) => (
  <PdfSection
    title="Documents"
    isEmpty={!documents?.length}
    emptyMessage="No documents found."
  >
    <PdfTable columns={columns} rows={documents} rowKey={(d) => d.id} />
  </PdfSection>
);

export default PdfDocuments;

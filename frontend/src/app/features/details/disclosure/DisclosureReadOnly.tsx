import React from 'react';
import { formatDate } from '../../../helpers/utility';
import {
  disclosureDateFields,
  officialFields,
  populatedFields,
  sectionOneFields,
  sectionTwoFields,
} from './disclosureDisplay';

interface DisclosureReadOnlyProps {
  formData: Record<string, any>;
  showEditableDates: boolean;
  showReadOnlyDates: boolean;
}

const FieldLine = ({ label, value }: { label: string; value: string }) => (
  <div className="d-flex pb-2">
    <div className="col-lg-6 col-md-6 col-sm-6 custom-disclosure-lbl-text">
      {label}
    </div>
    <div className="col-lg-6 col-md-6 col-sm-6 custom-disclosure-input-text">
      {value}
    </div>
  </div>
);

const FieldBlock = ({
  title,
  fields,
}: {
  title: string;
  fields: Array<{ key: string; label: string; value: string }>;
}) => {
  if (fields.length === 0) {
    return null;
  }
  return (
    <div className="mt-3">
      <div className="custom-disclosure-lbl-text pb-2">{title}</div>
      {fields.map((field) => (
        <FieldLine key={field.key} label={field.label} value={field.value} />
      ))}
    </div>
  );
};

const DisclosureReadOnly: React.FC<DisclosureReadOnlyProps> = ({
  formData,
  showEditableDates,
  showReadOnlyDates,
}) => {
  const dates = populatedFields(
    formData,
    disclosureDateFields.filter((field) =>
      field.editable ? showEditableDates : showReadOnlyDates,
    ),
  ).map((field) => ({
    ...field,
    value: formatDate(field.value) || field.value,
  }));
  const owners = Array.isArray(formData.owners) ? formData.owners : [];
  const pids = Array.isArray(formData.pids) ? formData.pids : [];
  const sectionTwo = populatedFields(formData, sectionTwoFields);
  const showSectionTwo = sectionTwo.length > 0 || pids.length > 0;

  return (
    <div>
      {dates.length > 0 && (
        <div className="mt-3">
          {dates.map((field) => (
            <FieldLine
              key={field.key}
              label={field.label}
              value={field.value}
            />
          ))}
        </div>
      )}
      <FieldBlock
        title="Officials"
        fields={populatedFields(formData, officialFields)}
      />
      <OwnerSection
        owners={owners}
        names={populatedFields(formData, sectionOneFields)}
      />
      {showSectionTwo && (
        <div className="mt-3">
          <div className="custom-disclosure-lbl-text pb-2">
            II Site Information
          </div>
          {sectionTwo.map((field) => (
            <FieldLine
              key={field.key}
              label={field.label}
              value={field.value}
            />
          ))}
          {pids.length > 0 && (
            <FieldLine label="PIDs" value={pids.join(', ')} />
          )}
        </div>
      )}
    </div>
  );
};

const OwnerSection = ({
  owners,
  names,
}: {
  owners: Array<{
    name?: string | null;
    companyContact?: string | null;
    authorizedAgent?: boolean;
  }>;
  names: Array<{ key: string; label: string; value: string }>;
}) => {
  if (owners.length === 0 && names.length === 0) {
    return null;
  }
  return (
    <div className="mt-3">
      <div className="custom-disclosure-lbl-text pb-2">
        I Site Owner and Contacts
      </div>
      {owners.map((owner, index) => (
        <div key={`${owner.name ?? 'owner'}-${index}`} className="pb-2">
          {owner.name && <FieldLine label="Owner" value={owner.name} />}
          {owner.companyContact && (
            <FieldLine label="Company contact" value={owner.companyContact} />
          )}
          {owner.authorizedAgent && (
            <FieldLine label="Authorized agent" value="Yes" />
          )}
        </div>
      ))}
      {names.map((field) => (
        <FieldLine key={field.key} label={field.label} value={field.value} />
      ))}
    </div>
  );
};

export default DisclosureReadOnly;

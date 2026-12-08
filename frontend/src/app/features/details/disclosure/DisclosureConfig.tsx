import { ColumnSize } from '../../../components/grid/columnSize';
import { SectionColumn } from '../../../components/grid/SectionColumn';
import { DropdownItem } from '../../../components/action/IActions';
import {
  FormFieldType,
  IFormField,
} from '../../../components/input-controls/IFormField';

import { SRVisibility } from '../../../helpers/requests/srVisibility';
import { SiteDetailsMode } from '../dto/SiteDetailsMode';

const editCol = 'col-12';

const disclosureEditDate = (
  label: string,
  graphQLPropertyName: string,
  required = false,
): IFormField => ({
  type: FormFieldType.Date,
  label,
  placeholder: 'MM/DD/YY',
  graphQLPropertyName,
  value: '',
  colSize: editCol,
  customLabelCss: 'custom-disclosure-lbl-text',
  customInputTextCss: 'custom-disclosure-input-text',
  customEditLabelCss: 'custom-disclosure-edit-label',
  customEditInputTextCss:
    'custom-disclosure-edit-input .rs-input .rs-input-group-addon',
  validation: required
    ? { required: true, customMessage: `${label} is required.` }
    : undefined,
});

const disclosureEditText = (
  label: string,
  graphQLPropertyName: string,
  colSize = editCol,
): IFormField => ({
  type: FormFieldType.Text,
  label,
  graphQLPropertyName,
  value: '',
  colSize,
  customLabelCss: 'custom-disclosure-lbl-text',
  customInputTextCss: 'custom-disclosure-input-text',
  customEditLabelCss: 'custom-disclosure-edit-label',
  customEditInputTextCss: 'custom-disclosure-edit-input',
});

const disclosureEditFields = (): IFormField[] => [
  disclosureEditDate(
    'Date Received by Site Registrar',
    'siteRegDateRecd',
    true,
  ),
  disclosureEditDate('Date Completed', 'dateCompleted', true),
  disclosureEditDate('Date Received by Local Authority', 'localAuthDateRecd'),
  disclosureEditDate(
    'Date Submitted to Site Registrar',
    'localAuthDateSubmitted',
  ),
  disclosureEditDate(
    'Date Forwarded to Regional Waste Manager',
    'localAuthDateForwarded',
  ),
  disclosureEditDate(
    'Date Received by Regional Waste Manager',
    'rwmDateReceived',
  ),
  disclosureEditDate(
    'Date of Regional Waste Manager Decision',
    'rwmDateDecision',
  ),
  disclosureEditDate('Date Entered', 'siteRegDateEntered'),
  disclosureEditText('Local Authority', 'localAuthorityName'),
  disclosureEditText('Agency', 'localAuthorityAgency'),
  disclosureEditText('Address', 'localAuthorityAddress'),
  disclosureEditText('Email', 'localAuthorityEmail'),
  disclosureEditText('Phone', 'localAuthorityPhone'),
  disclosureEditText('Fax', 'localAuthorityFax'),
  disclosureEditText('Site Registrar', 'siteRegistrarName'),
  disclosureEditText('Regional Waste Manager', 'regionalWasteManagerName'),
  disclosureEditText(
    'Regional Waste Manager Phone',
    'regionalWasteManagerPhone',
  ),
  disclosureEditText('Regional Waste Manager Fax', 'regionalWasteManagerFax'),
  disclosureEditText('Owner', 'ownerName'),
  disclosureEditText('Company contact', 'ownerCompanyContact'),
  disclosureEditText('Authorized agent (Y/N)', 'ownerAuthorizedAgent'),
  disclosureEditText('Person Who Completed the Site Profile', 'completorName'),
  disclosureEditText('Primary Contact', 'contactName'),
  disclosureEditText('Address', 'siteAddress'),
  disclosureEditText('City', 'siteCity'),
  disclosureEditText('Postal Code', 'sitePostalCode'),
  disclosureEditText('Latitude', 'latitude'),
  disclosureEditText('Longitude', 'longitude'),
];

export const siteDisclosureConfig = (
  schedule2Refs: { key: string; value: string; metaData: string }[],
  userMode?: SiteDetailsMode,
) => {
  const disclosureStatementConfig: IFormField[][] = [
    [
      {
        type: FormFieldType.Date,
        label: 'Date Received by Site Registrar',
        placeholder: 'MM/DD/YY',
        graphQLPropertyName: 'siteRegDateRecd',
        value: '',
        colSize: 'col-xxl-2 col-xl-3 col-lg-4 col-md-5 col-sm-12',
        customLabelCss: 'custom-disclosure-lbl-text',
        customInputTextCss: 'custom-disclosure-input-text',
        customEditLabelCss: 'custom-disclosure-edit-label',
        customEditInputTextCss:
          'custom-disclosure-edit-input .rs-input .rs-input-group-addon',
        validation: {
          required: true,
          customMessage: '',
        },
      },
      {
        type: FormFieldType.Date,
        label: 'Date Completed',
        placeholder: 'MM/DD/YY',
        graphQLPropertyName: 'dateCompleted',
        value: '',
        colSize: 'col-xxl-2 col-xl-3 col-lg-4 col-md-5 col-sm-12',
        customLabelCss: 'custom-disclosure-lbl-text',
        customInputTextCss: 'custom-disclosure-input-text',
        customEditLabelCss: 'custom-disclosure-edit-label',
        customEditInputTextCss:
          'custom-disclosure-edit-input .rs-input .rs-input-group-addon',
        validation: {
          required: true,
          customMessage: '',
        },
      },
      {
        type: FormFieldType.Date,
        label: 'Date Received by Local Authority',
        placeholder: 'MM/DD/YY',
        graphQLPropertyName: 'localAuthDateRecd',
        value: '',
        colSize: 'col-xxl-2 col-xl-3 col-lg-4 col-md-5 col-sm-12',
        customLabelCss: 'custom-disclosure-lbl-text',
        customInputTextCss: 'custom-disclosure-input-text',
        customEditLabelCss: 'custom-disclosure-edit-label',
        customEditInputTextCss:
          'custom-disclosure-edit-input .rs-input .rs-input-group-addon',
      },
      {
        type: FormFieldType.Date,
        label: 'Date of Regional Waste Manager Decision',
        placeholder: 'MM/DD/YY',
        graphQLPropertyName: 'rwmDateDecision',
        value: '',
        colSize: 'col-xxl-2 col-xl-3 col-lg-4 col-md-5 col-sm-12',
        customLabelCss: 'custom-disclosure-lbl-text',
        customInputTextCss: 'custom-disclosure-input-text',
        customEditLabelCss: 'custom-disclosure-edit-label',
        customEditInputTextCss:
          'custom-disclosure-edit-input .rs-input .rs-input-group-addon',
      },
      {
        type: FormFieldType.Date,
        label: 'Date Entered',
        placeholder: 'MM/DD/YY',
        graphQLPropertyName: 'siteRegDateEntered',
        value: '',
        colSize: 'col-xxl-2 col-xl-3 col-lg-4 col-md-5 col-sm-12',
        customLabelCss: 'custom-disclosure-lbl-text',
        customInputTextCss: 'custom-disclosure-input-text',
        customEditLabelCss: 'custom-disclosure-edit-label',
        customEditInputTextCss:
          'custom-disclosure-edit-input .rs-input .rs-input-group-addon',
      },

      // Commenting the below method because I am not sure which dropdown type
      // we are going to use if it will be dropdown with search then uncomment the code otherwise delete it.

      // {
      //   type: FormFieldType.DropDownWithSearch,
      //   label: 'Internal Contact',
      //   isLabel: false,
      //   graphQLPropertyName: 'psnorgId',
      //   placeholder: 'Select Internal Contact.',
      //   isLoading: RequestStatus.idle,
      //   value: '',
      //   options: [],
      //   filteredOptions: [],
      //   colSize: 'col-xxl-2 col-xl-3 col-lg-4 col-md-5 col-sm-12',
      //   customLabelCss: 'custom-disclosure-lbl-text',
      //   customInputTextCss: 'custom-disclosure-input-text',
      //   customEditLabelCss: 'custom-disclosure-edit-label',
      //   customEditInputTextCss: 'custom-disclosure-edit-input',
      //   customPlaceholderCss: 'custom-disclosure-search-placeholder',
      //   customMenuMessage: <span>Please select site participant name:</span>,
      //   handleSearch: () => {},
      // },
    ],
  ];

  const disclosureStatementConfigEditMode: IFormField[][] = [
    disclosureEditFields(),
  ];

  const disclosureScheduleConfig: SectionColumn[] = [
    {
      id: 1,
      displayName: 'Schedule 2 Reference',
      active: true,
      graphQLPropertyName: 'schedule2ReferenceCode',
      displayType: {
        type: FormFieldType.DropDown,
        label: '',
        placeholder: 'Select Schedule 2 reference.',
        graphQLPropertyName: 'schedule2ReferenceCode',
        options: schedule2Refs?.map((ref) => ({
          key: ref.key,
          value:
            userMode === SiteDetailsMode.EditMode ? ref.metaData : ref.value,
        })),
        value: '',
        colSize: 'col-lg-6 col-md-6 col-sm-12',
        customInputTextCss: 'custom-disclosure-input-text-tbl',
        tableMode: true,
      },
      columnSize:
        userMode === SiteDetailsMode.EditMode
          ? ColumnSize.Default
          : ColumnSize.XtraSmall,
    },
    {
      id: 3,
      displayName: 'SR',
      active: true,
      graphQLPropertyName: 'srValue',
      displayType: {
        type: FormFieldType.Checkbox,
        label: 'SR',
        placeholder: '',
        graphQLPropertyName: 'srValue',
        value: false,
        tableMode: true,
        stickyCol: true,
      },
      dynamicColumn: true,
      columnSize: ColumnSize.XtraSmall,
      stickyCol: true,
    },
  ];

  const disclosureScheduleDescription: SectionColumn[] = [
    {
      id: 2,
      displayName: 'Description',
      active: true,
      graphQLPropertyName: 'description',
      displayType: {
        type: FormFieldType.Text,
        label: 'Description',
        isDisabled: true,
        placeholder: 'Select Schedule 2 reference.',
        graphQLPropertyName: 'description',
        value: '',
        colSize: 'col-lg-6 col-md-6 col-sm-12',
        customInputTextCss: 'custom-disclosure-input-text-tbl',
        tableMode: true,
      },
      columnSize: ColumnSize.Triple,
    },
  ];

  const disclosureScheduleExternalConfig: SectionColumn[] = [
    {
      id: 1,
      displayName: 'Schedule 2 Reference',
      active: true,
      graphQLPropertyName: 'schedule2ReferenceCode',
      displayType: {
        type: FormFieldType.DropDown,
        label: '',
        placeholder: 'Select Schedule 2 reference.',
        graphQLPropertyName: 'schedule2ReferenceCode',
        options: schedule2Refs,
        value: '',
        colSize: 'col-lg-6 col-md-6 col-sm-12',
        customInputTextCss: 'custom-disclosure-input-text-tbl',
        tableMode: true,
      },
      columnSize: ColumnSize.XtraSmall,
    },
    {
      id: 2,
      displayName: 'Description',
      active: true,
      graphQLPropertyName: 'description',
      displayType: {
        type: FormFieldType.Text,
        label: 'Description',
        placeholder: 'Select Schedule 2 reference.',
        graphQLPropertyName: 'description',
        isDisabled: true,
        value: '',
        colSize: 'col-lg-6 col-md-6 col-sm-12',
        customInputTextCss: 'custom-disclosure-input-text-tbl',
        tableMode: true,
      },
      columnSize: ColumnSize.Triple,
    },
  ];

  const disclosureCommentsConfig: IFormField[][] = [
    [
      {
        type: FormFieldType.TextArea,
        label:
          'Provide a brief summary of the planned activity and proposed land use at the site.',
        placeholder: 'Provide a brief summary....',
        graphQLPropertyName: 'plannedActivityComment',
        value: '',
        colSize: 'col-lg-12 col-md-12 col-sm-12',
        customLabelCss: 'custom-disclosure-lbl-text',
        customInputTextCss: 'custom-disclosure-input-text',
        customEditLabelCss: 'custom-disclosure-edit-label',
        customEditInputTextCss: 'custom-disclosure-edit-input',
        textAreaRow: 3,
        validation: {
          maxLength: 2000,
        },
      },
    ],
    [
      {
        type: FormFieldType.TextArea,
        label:
          'Indicate the information used to complete this site disclosure statement including a list of record searches completed.',
        placeholder: 'Provide site disclosure statement....',
        graphQLPropertyName: 'siteDisclosureComment',
        value: '',
        colSize: 'col-lg-12 col-md-12 col-sm-12',
        customLabelCss: 'custom-disclosure-lbl-text',
        customInputTextCss: 'custom-disclosure-input-text',
        customEditLabelCss: 'custom-disclosure-edit-label',
        customEditInputTextCss: 'custom-disclosure-edit-input',
        textAreaRow: 4,
        validation: {
          maxLength: 2000,
        },
      },
    ],
    [
      {
        type: FormFieldType.TextArea,
        label:
          'List any past or present government orders, permits, approvals, certificates or notifications pertaining to the environmental condition of the site.',
        placeholder: 'List goverment orders....',
        graphQLPropertyName: 'govDocumentsComment',
        value: '',
        colSize: 'col-lg-12 col-md-12 col-sm-12',
        customLabelCss: 'custom-disclosure-lbl-text',
        customInputTextCss: 'custom-disclosure-input-text',
        customEditLabelCss: 'custom-disclosure-edit-label',
        customEditInputTextCss: 'custom-disclosure-edit-input',
        textAreaRow: 1,
        validation: {
          maxLength: 2000,
        },
      },
    ],
    [
      {
        type: FormFieldType.TextArea,
        label: 'Comments',
        placeholder: 'Comments',
        graphQLPropertyName: 'comments',
        value: '',
        colSize: 'col-lg-12 col-md-12 col-sm-12',
        customLabelCss: 'custom-disclosure-lbl-text',
        customInputTextCss: 'custom-disclosure-input-text',
        customEditLabelCss: 'custom-disclosure-edit-label',
        customEditInputTextCss: 'custom-disclosure-edit-input',
        textAreaRow: 3,
        validation: {
          maxLength: 2000,
        },
      },
    ],
  ];

  const srVisibilityConfig: DropdownItem[] = [
    {
      label: 'Show on SR',
      value: SRVisibility.ShowSR,
    },
    {
      label: 'Hide on SR',
      value: SRVisibility.HideSR,
    },
  ];

  const disclosureScheduleInternalConfig =
    userMode !== SiteDetailsMode.EditMode
      ? [
          ...disclosureScheduleConfig.slice(0, 1),
          ...disclosureScheduleDescription,
          ...disclosureScheduleConfig.slice(1),
        ]
      : [...disclosureScheduleConfig];

  return {
    disclosureStatementConfig,
    disclosureStatementConfigEditMode,
    disclosureScheduleInternalConfig,
    disclosureScheduleExternalConfig,
    disclosureCommentsConfig,
    srVisibilityConfig,
  };
};

import { ColumnSize } from '../../../components/grid/columnSize';
import { SectionColumn } from '../../../components/grid/SectionColumn';
import { DropdownItem } from '../../../components/action/IActions';
import { FormFieldType } from '../../../components/input-controls/IFormField';

import { SRVisibility } from '../../../helpers/requests/srVisibility';
import { RequestStatus } from '../../../helpers/requests/status';

const participantCss = {
  customLabelCss: 'custom-participant-lbl-text',
  customInputTextCss: 'custom-participant-input-text',
  customEditLabelCss: 'custom-participant-edit-label',
  customEditInputTextCss: 'custom-participant-edit-input',
};

const participantDateEditCss =
  'custom-participant-edit-input .rs.input .rs-input-group-addon';

const locationColumn = (): SectionColumn => ({
  id: 2,
  displayName: 'Location',
  active: true,
  graphQLPropertyName: 'location',
  columnSize: ColumnSize.Double,
  displayType: {
    type: FormFieldType.Text,
    label: 'Location',
    placeholder: '',
    graphQLPropertyName: 'location',
    value: '',
    colSize: 'col-lg-12 col-md-12 col-sm-12',
    ...participantCss,
    tableMode: true,
    isDisabled: true,
  },
});

const roleColumn = (): SectionColumn => ({
  id: 3,
  displayName: 'Role(s)',
  active: true,
  graphQLPropertyName: 'prCode',
  columnSize: ColumnSize.Double,
  displayType: {
    type: FormFieldType.DropDown,
    label: '',
    graphQLPropertyName: 'prCode',
    placeholder: 'Please select the role',
    value: '',
    options: [],
    colSize: 'col-lg-6 col-md-6 col-sm-12',
    ...participantCss,
    tableMode: true,
    customInfoMessage: null,
    validation: {
      required: true,
      customMessage: 'Role(s) is required.',
    },
  },
});

const dateColumn = (
  id: number,
  displayName: string,
  graphQLPropertyName: string,
  columnSize: ColumnSize,
  required = false,
): SectionColumn => ({
  id,
  displayName,
  active: true,
  graphQLPropertyName,
  columnSize,
  displayType: {
    type: FormFieldType.Date,
    graphQLPropertyName,
    label: '',
    placeholder: 'MM/DD/YY',
    value: '',
    colSize: 'col-lg-6 col-md-6 col-sm-12',
    customLabelCss: participantCss.customLabelCss,
    customInputTextCss: participantCss.customInputTextCss,
    customEditLabelCss: participantCss.customEditLabelCss,
    customEditInputTextCss: participantDateEditCss,
    tableMode: true,
    ...(required
      ? {
          validation: {
            required: true,
            customMessage: `${displayName} is required.`,
          },
        }
      : {}),
  },
});

export const GetConfig = () => {
  const participantColumnInternal: SectionColumn[] = [
    {
      id: 1,
      displayName: 'Participant Name',
      active: true,
      graphQLPropertyName: 'psnorgId',
      columnSize: ColumnSize.Small,
      displayType: {
        type: FormFieldType.DropDownWithSearch,
        label: '',
        isLabel: false,
        graphQLPropertyName: 'psnorgId',
        placeholder: 'Please enter participant name.',
        isLoading: RequestStatus.idle,
        value: '',
        options: [],
        filteredOptions: [],
        colSize: 'col-lg-6 col-md-6 col-sm-12',
        ...participantCss,
        customPlaceholderCss: 'custom-participant-search-placeholder',
        customMenuMessage: <span>Please select site participant name:</span>,
        tableMode: true,
        handleSearch: () => {},
        validation: {
          required: true,
          customMessage: 'Participant Name is required.',
        },
      },
    },
    locationColumn(),
    roleColumn(),
    dateColumn(4, 'Start Date', 'effectiveDate', ColumnSize.Small, true),
    dateColumn(5, 'End Date', 'endDate', ColumnSize.Small),
    {
      id: 6,
      displayName: 'Note',
      active: true,
      graphQLPropertyName: 'note',
      columnSize: ColumnSize.Triple,
      displayType: {
        type: FormFieldType.Text,
        label: 'Note',
        placeholder: 'Note',
        graphQLPropertyName: 'note',
        value: '',
        colSize: 'col-lg-12 col-md-12 col-sm-12',
        ...participantCss,
        tableMode: true,
        validation: {
          maxLength: 255, // Set a maximum length for the note
        },
      },
    },
    {
      id: 7,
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
      columnSize: ColumnSize.XtraSmall,
      stickyCol: true,
      dynamicColumn: true,
    },
  ];

  const participantColumnExternal: SectionColumn[] = [
    {
      id: 1,
      displayName: 'Participant Name',
      active: true,
      graphQLPropertyName: 'psnorgId',
      columnSize: ColumnSize.Double,
      displayType: {
        type: FormFieldType.DropDownWithSearch,
        label: '',
        isLabel: false,
        graphQLPropertyName: 'psnorgId',
        placeholder: 'Please enter participant name.',
        isLoading: RequestStatus.idle,
        value: '',
        options: [],
        filteredOptions: [],
        colSize: 'col-lg-6 col-md-6 col-sm-12',
        ...participantCss,
        customPlaceholderCss: 'custom-participant-search-placeholder',
        customMenuMessage: <span>Please select site participant name:</span>,
        tableMode: true,
        validation: {
          required: true,
          customMessage: 'Participant Name is required.',
        },
      },
    },
    locationColumn(),
    roleColumn(),
    dateColumn(4, 'Start Date', 'effectiveDate', ColumnSize.Default, true),
    dateColumn(5, 'End Date', 'endDate', ColumnSize.Default),
    {
      id: 6,
      displayName: 'Note',
      active: true,
      graphQLPropertyName: 'note',
      columnSize: ColumnSize.Triple,
      displayType: {
        type: FormFieldType.TextArea,
        label: '',
        placeholder: 'Note',
        graphQLPropertyName: 'note',
        value: '',
        colSize: 'col-lg-12 col-md-12 col-sm-12',
        ...participantCss,
        tableMode: true,
      },
    },
  ];

  const srVisibilityParcticConfig: DropdownItem[] = [
    {
      label: 'Show on SR',
      value: SRVisibility.ShowSR,
    },
    {
      label: 'Hide on SR',
      value: SRVisibility.HideSR,
    },
  ];

  return {
    participantColumnInternal,
    participantColumnExternal,
    srVisibilityParcticConfig,
  };
};

export default GetConfig;

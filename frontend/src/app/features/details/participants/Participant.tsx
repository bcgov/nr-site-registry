import { useCallback, useEffect, useState } from 'react';
import {
  useSectionSearchQuery,
  useSectionSortQuery,
} from '../sectionListQuery';
import { SortByDirection } from '../../../../graphql/generated';
import { UserType } from '../../../helpers/requests/userType';
import { SiteDetailsMode } from '../dto/SiteDetailsMode';
import { RequestStatus } from '../../../helpers/requests/status';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch } from '../../../Store';
import {
  resetSiteDetails,
  siteDetailsMode,
  trackChanges,
} from '../../site/dto/SiteSlice';
import {
  ChangeTracker,
  IChangeType,
} from '../../../components/common/IChangeType';
import {
  getFieldLabel,
  ChangeContext,
} from '../../../helpers/fieldLabelMapper';
import { SRVisibility } from '../../../helpers/requests/srVisibility';
import './Participant.css';
import SearchInput from '../../../components/search/SearchInput';
import Sort from '../../../components/sort/Sort';
import {
  fetchSiteParticipants,
  siteParticipants,
  updateSiteParticipants,
} from './ParticipantSlice';
import { useParams } from 'react-router-dom';
import GetConfig from './ParticipantConfig';
import { v4 } from 'uuid';
import {
  getAxiosInstance,
  getUser,
  isUserOfType,
  parseDate,
  resultCache,
  UpdateDisplayTypeParams,
  updateTableColumn,
  UserRoleType,
} from '../../../helpers/utility';
import ModalDialog from '../../../components/modaldialog/ModalDialog';
import { participantRoleDrpdown } from '../dropdowns/DropdownSlice';
import infoIcon from '../../../images/info-icon.png';
import { GRAPHQL } from '../../../helpers/endpoints';
import { print } from 'graphql';
import { graphQLPeopleOrgsCd } from '../../site/graphql/Dropdowns';
import { IComponentProps } from '../navigation/NavigationPillsConfig';
import ParticipantTable from './ParticipantTable';
import {
  getSiteParticipants,
  saveRequestStatus,
  setupSiteParticipantDataForSaving,
} from '../SaveSiteDetailsSlice';
import { UserActionEnum } from '../../../common/userActionEnum';
import { SRApprovalStatusEnum } from '../../../common/srApprovalStatusEnum';
import { FormFieldType } from '../../../components/input-controls/IFormField';
import { formatParticipantRoles } from '../duplicateRecordDisplay';

const Participants: React.FC<IComponentProps> = ({ showPending = false }) => {
  const {
    participantColumnInternal,
    participantColumnExternal,
    srVisibilityParcticConfig,
  } = GetConfig();
  const particRoleDropdwn = useSelector(participantRoleDrpdown);
  const { siteParticipants: siteParticipant, status } =
    useSelector(siteParticipants);
  const trackParticipant = useSelector(getSiteParticipants);
  const dispatch = useDispatch<AppDispatch>();
  const resetDetails = useSelector(resetSiteDetails);
  const saveSiteDetailsRequestStatus = useSelector(saveRequestStatus);
  const mode = useSelector(siteDetailsMode);
  const { id } = useParams();
  const loggedInUser = getUser();

  const [internalRow, setInternalRow] = useState(participantColumnInternal);
  const [externalRow, setExternalRow] = useState(participantColumnExternal);
  const roleColumnsForView = (columns: typeof participantColumnInternal) =>
    columns.map((column) =>
      column.graphQLPropertyName === 'prCode'
        ? {
            ...column,
            graphQLPropertyName: 'roleDescriptions',
            displayType: column.displayType
              ? {
                  ...column.displayType,
                  type: FormFieldType.Text,
                  graphQLPropertyName: 'roleDescriptions',
                }
              : column.displayType,
          }
        : column,
    );
  const [userType, setUserType] = useState<UserType>(UserType.External);
  const [viewMode, setViewMode] = useState(SiteDetailsMode.ViewOnlyMode);
  const [formData, setFormData] = useState<
    { [key: string]: any | [Date, Date] }[]
  >(siteParticipant ?? []);
  const { sortBy, sortByDir, gridSort, setQuery, setColumnSort } =
    useSectionSortQuery([
      'psnorgId',
      'prCode',
      'effectiveDate',
      'endDate',
      'note',
    ]);
  const sortByValue =
    sortBy === 'effectiveDate'
      ? {
          sortBy: sortByDir === SortByDirection.Desc ? 'newToOld' : 'oldTonew',
        }
      : {};
  const { search, setSearch } = useSectionSearchQuery();
  const [searchSiteParticipant, setSearchSiteParticipant] = useState('');
  const [selectedRows, setSelectedRows] = useState<
    {
      participantId: any;
      psnorgId: any;
      prCode: string;
      particRoleId: string;
      apiAction: string;
    }[]
  >([]);
  const [isDelete, setIsDelete] = useState(false);
  const [options, setOptions] = useState<{ key: any; value: any }[]>([]);

  // Handle user type based on username
  useEffect(() => {
    if (
      isUserOfType(UserRoleType.CLIENT) ||
      isUserOfType(UserRoleType.PUBLIC)
    ) {
      setUserType(UserType.External);
    } else if (isUserOfType(UserRoleType.INTERNAL)) {
      setUserType(UserType.Internal);
    }
  }, [loggedInUser]);

  // Handle view mode changes
  useEffect(() => {
    setViewMode(mode);
  }, [mode]);

  // THIS MAY CHANGE IN FUTURE. NEED TO DISCUSS AS API NEEDS TO BE CALLED AGAIN
  // IF SAVED OR CANCEL BUTTON ON TOP IS CLICKED
  useEffect(() => {
    if (resetDetails) {
      dispatch(fetchSiteParticipants({ siteId: id ?? '', showPending: false }));
    }
  }, [resetDetails, saveSiteDetailsRequestStatus]);

  // Function to fetch notation participant
  const fetchSiteParticipant = useCallback(async (searchParam: string) => {
    if (searchParam.trim()) {
      try {
        // Check cache first
        if (resultCache[searchParam]) {
          return resultCache[searchParam];
        }

        const response = await getAxiosInstance().post(GRAPHQL, {
          operationName: 'getPeopleOrgsCd',
          query: print(graphQLPeopleOrgsCd()),
          variables: { searchParam },
        });

        // Store result in cache if successful
        const getPeopleOrgsCd = response?.data?.data?.getPeopleOrgsCd;

        if (getPeopleOrgsCd?.success && getPeopleOrgsCd.data?.length > 0) {
          resultCache[searchParam] = getPeopleOrgsCd.data;
          return getPeopleOrgsCd;
        }
      } catch (error) {
        console.error('Error fetching participant:', error);
        return [];
      }
    }
    return [];
  }, []);

  // Handle search action
  const handleSearch = useCallback(
    (value: any) => {
      setSearchSiteParticipant(value.trim());
      setInternalRow((prev) =>
        updateTableColumn(prev, {
          indexToUpdate: prev.findIndex(
            (item) => item.displayType?.graphQLPropertyName === 'psnorgId',
          ),
          updates: {
            isLoading: RequestStatus.loading,
            // options: options,
            filteredOptions: [],
            handleSearch,
            customInfoMessage: <></>,
          },
        }),
      );
    },
    [options],
  );

  // Update form data when site participant change
  useEffect(() => {
    if (status === RequestStatus.success && siteParticipant) {
      const uniquePsnOrgs = Array.from(
        new Map(
          siteParticipant.map((item: any) => [
            item.psnorgId,
            { key: item.psnorgId, value: item.displayName },
          ]),
        ).values(),
      );
      setOptions(uniquePsnOrgs);
      // Parameters for the update
      let params: UpdateDisplayTypeParams = {
        indexToUpdate: participantColumnInternal.findIndex(
          (item) => item.displayType?.graphQLPropertyName === 'psnorgId',
        ),
        updates: {
          isLoading: RequestStatus.success,
          options: uniquePsnOrgs,
          filteredOptions: [],
          handleSearch,
          customInfoMessage: <></>,
        },
      };
      setExternalRow(updateTableColumn(externalRow, params));
      setInternalRow(updateTableColumn(internalRow, params));
    }
  }, [siteParticipant, status]);

  // Search participant effect with debounce
  useEffect(() => {
    if (searchSiteParticipant) {
      const timeoutId = setTimeout(async () => {
        const res = await fetchSiteParticipant(searchSiteParticipant);
        const indexToUpdate = participantColumnInternal.findIndex(
          (item) => item.displayType?.graphQLPropertyName === 'psnorgId',
        );
        const infoMsg = !res.success ? (
          <div className="px-2">
            <img
              src={infoIcon}
              alt="info"
              aria-hidden="true"
              role="img"
              aria-label="User image"
            />
            <span
              aria-label={'info-message'}
              className="text-wrap px-2 custom-not-found"
            >
              No results found.
            </span>
          </div>
        ) : (
          <></>
        );

        setInternalRow((prev) =>
          updateTableColumn(prev, {
            indexToUpdate,
            updates: {
              isLoading: RequestStatus.success,
              options,
              filteredOptions:
                res.data ?? resultCache[searchSiteParticipant] ?? [],
              customInfoMessage: infoMsg,
              handleSearch,
            },
          }),
        );
      }, 300);

      return () => clearTimeout(timeoutId);
    }
  }, [searchSiteParticipant, options]);

  useEffect(() => {
    if (particRoleDropdwn) {
      const indexToUpdate = participantColumnInternal.findIndex(
        (item) => item.displayType?.graphQLPropertyName === 'prCode',
      );
      let params: UpdateDisplayTypeParams = {
        indexToUpdate: indexToUpdate,
        updates: {
          options: particRoleDropdwn.data || [],
        },
      };
      setExternalRow((prev) => updateTableColumn(prev, params));
      setInternalRow((prev) => updateTableColumn(prev, params));
    }
  }, [particRoleDropdwn]);

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(event.target.value);
  };

  const deepSearch = (obj: any, searchTerm: string): boolean => {
    for (const key in obj) {
      const value = obj[key];
      if (typeof value === 'object') {
        if (deepSearch(value, searchTerm)) {
          return true;
        }
      }

      const stringValue =
        typeof value === 'string'
          ? value.toLowerCase()
          : String(value).toLowerCase();

      if (key === 'effectiveDate' || key === 'endDate') {
        const date = new Date(value);
        const formattedDate = date
          .toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })
          .toLowerCase();
        const ordinalSuffixPattern = /\b(\d+)(st|nd|rd|th)\b/g;
        searchTerm = searchTerm.replace(ordinalSuffixPattern, '$1');
        if (formattedDate.includes(searchTerm)) {
          return true;
        }
      }

      if (stringValue.includes(searchTerm)) {
        return true;
      }
    }
    return false;
  };

  const clearSearch = () => {
    setSearch('');
  };

  useEffect(() => {
    if (status !== RequestStatus.success || !siteParticipant) {
      return;
    }
    const term = search.toLowerCase().trim();
    const participantsWithRoles = siteParticipant.map((participant: any) => ({
      ...participant,
      roleDescriptions: formatParticipantRoles(participant),
    }));
    setFormData(
      term
        ? participantsWithRoles.filter((participant: any) =>
            deepSearch(participant, term),
          )
        : participantsWithRoles,
    );
  }, [siteParticipant, status, search]);

  const handleRemoveParticipant = (particIsDelete: boolean = false) => {
    if (particIsDelete) {
      // Remove selected rows from formData state
      const updateParticipant = (participants: any) => {
        return participants.map((participant: any) => {
          if (
            selectedRows.some(
              (row) =>
                row.participantId === participant.id &&
                row.psnorgId === participant.psnorgId &&
                row.prCode === participant.prCode &&
                row.particRoleId === participant.particRoleId,
            )
          ) {
            return {
              ...participant,
              apiAction: UserActionEnum.deleted, // Mark as deleted
              srAction: SRApprovalStatusEnum.Pending,
            };
          }
          return participant;
        });
      };

      // Update both formData and trackParticipant
      const updatedPartics = updateParticipant(formData);
      const updatedTrackNotatn = updateParticipant(
        trackParticipant ?? formData,
      );

      // Filter out participants based on selectedRows for formData
      const filteredPartics = updatedPartics.filter(
        (participant: any) =>
          !selectedRows.some(
            (row) =>
              row.participantId === participant.id &&
              row.psnorgId === participant.psnorgId &&
              row.prCode === participant.prCode &&
              row.particRoleId === participant.particRoleId,
          ),
      );
      setFormData(filteredPartics);
      dispatch(updateSiteParticipants(filteredPartics));
      dispatch(setupSiteParticipantDataForSaving(updatedTrackNotatn));
      const tracker = new ChangeTracker(
        IChangeType.Deleted,
        getFieldLabel('psnorgId'),
        ChangeContext.SITE_PARTICIPANT,
      );
      dispatch(trackChanges(tracker.toPlainObject()));
      // Clear selectedRows state
      setSelectedRows([]);
      setIsDelete(false);
    } else {
      setIsDelete(true);
    }
  };

  const handleTableChange = (event: any) => {
    if (
      event.property.includes('select_all') ||
      event.property.includes('select_row')
    ) {
      let rows = event.property === 'select_row' ? [event.row] : event.value;
      let isTrue =
        event.property === 'select_row' ? event.value : event.selected;
      // Update selectedRows state based on checkbox selection
      if (isTrue) {
        setSelectedRows((prevSelectedRows) => [
          ...prevSelectedRows,
          ...rows.map((row: any) => ({
            participantId: row.id,
            psnorgId: row.psnorgId,
            prCode: row.prCode,
            particRoleId: row.particRoleId,
            apiAction: row.apiAction,
          })),
        ]);
      } else {
        setSelectedRows((prevSelectedRows) =>
          prevSelectedRows.filter(
            (selectedRow) =>
              !rows.some(
                (row: any) =>
                  selectedRow.participantId === row.id &&
                  selectedRow.psnorgId === row.psnorgId &&
                  selectedRow.prCode === row.prCode &&
                  selectedRow.particRoleId === row.particRoleId,
                selectedRow.apiAction === rows.apiAction,
              ),
          ),
        );
      }
    } else {
      const updateParticipants = (participants: any, event: any) => {
        return participants.map((participant: any) => {
          if (participant.id === event.row.id) {
            const isPsnorgId =
              typeof event.value === 'object' &&
              event.value !== null &&
              event.property === 'psnorgId';

            if (isPsnorgId) {
              const params: UpdateDisplayTypeParams = {
                indexToUpdate: participantColumnInternal.findIndex(
                  (item) =>
                    item.displayType?.graphQLPropertyName === 'psnorgId',
                ),
                updates: {
                  isLoading: RequestStatus.success,
                  options,
                  filteredOptions: [],
                  handleSearch,
                  customInfoMessage: <></>,
                },
              };
              setInternalRow(updateTableColumn(internalRow, params));
            }

            if (
              viewMode === SiteDetailsMode.SRMode &&
              event.property === 'srValue'
            ) {
              return {
                ...participant,
                [event.property]: isPsnorgId ? event.value.key : event.value,
                displayName: isPsnorgId
                  ? event.value.value
                  : participant.displayName,
                apiAction: participant?.apiAction ?? UserActionEnum.updated,
                srAction: event.value
                  ? SRApprovalStatusEnum.Public
                  : SRApprovalStatusEnum.Private,
              };
            } else {
              return {
                ...participant,
                [event.property]: isPsnorgId ? event.value.key : event.value,
                displayName: isPsnorgId
                  ? event.value.value
                  : participant.displayName,
                apiAction: participant?.apiAction ?? UserActionEnum.updated,
                srAction: SRApprovalStatusEnum.Pending,
              };
            }
          }
          return participant;
        });
      };

      // Update both formData and trackNotation
      const updatedParticipants = updateParticipants(formData, event);
      const updatedTrackNotatn = updateParticipants(
        trackParticipant ?? formData,
        event,
      );

      setFormData(updatedParticipants);
      dispatch(updateSiteParticipants(updatedParticipants));
      dispatch(setupSiteParticipantDataForSaving(updatedTrackNotatn));
      const currLabel =
        participantColumnInternal &&
        participantColumnInternal.find(
          (row) => row.graphQLPropertyName === event.property,
        );
      if (viewMode === SiteDetailsMode.SRMode && event.property === 'srValue') {
        if (event.row?.apiAction !== UserActionEnum.added) {
          const tracker = new ChangeTracker(
            IChangeType.Modified,
            getFieldLabel('srValue'),
            ChangeContext.SITE_PARTICIPANT,
          );
          dispatch(trackChanges(tracker.toPlainObject()));
        }
      } else {
        if (event.row?.apiAction !== UserActionEnum.added) {
          const tracker = new ChangeTracker(
            IChangeType.Modified,
            getFieldLabel(event.property),
            ChangeContext.SITE_PARTICIPANT,
          );
          dispatch(trackChanges(tracker.toPlainObject()));
        }
      }
    }
  };

  const handleColumnSort = (columnId: string) => {
    setColumnSort(columnId);
  };

  const handleSortChange = (
    _graphQLPropertyName: any,
    value: String | [Date, Date],
  ) => {
    if (value === 'newToOld' || value === 'oldTonew') {
      setQuery({
        sortBy: 'effectiveDate',
        sortByDir:
          value === 'newToOld' ? SortByDirection.Desc : SortByDirection.Asc,
      });
    }
  };

  const handleAddParticipant = () => {
    const newParticipant = {
      particRoleId: v4(),
      id: v4(),
      psnorgId: '',
      siteId: id,
      prCode: '',
      displayName: '',
      description: '',
      effectiveDate: new Date(),
      endDate: null,
      note: '',
      apiAction: UserActionEnum.added,
      srAction: SRApprovalStatusEnum.Pending,
    };
    setFormData((prevData) => [newParticipant, ...prevData]);
    dispatch(updateSiteParticipants([newParticipant, ...formData]));
    dispatch(
      setupSiteParticipantDataForSaving([
        newParticipant,
        ...(trackParticipant ?? formData),
      ]),
    );
    const tracker = new ChangeTracker(
      IChangeType.Added,
      getFieldLabel('psnorgId'),
      ChangeContext.SITE_PARTICIPANT,
    );
    dispatch(trackChanges(tracker.toPlainObject()));
  };

  const handleItemClick = (value: string) => {
    switch (value) {
      case SRVisibility.ShowSR:
        break;
      case SRVisibility.HideSR:
        break;
      default:
        break;
    }
  };

  return (
    <div
      className="row"
      id="participant-component"
      data-testid="participant-component"
    >
      {!showPending && (
        <div className="row">
          <div className={`mb-3 col-lg-8`}>
            <SearchInput
              label={'Search'}
              searchTerm={search}
              clearSearch={clearSearch}
              handleSearchChange={handleSearchChange}
            />
          </div>
          <div className={`col-lg-4`}>
            <Sort
              formData={sortByValue}
              editMode={true}
              handleSortChange={handleSortChange}
            />
          </div>
        </div>
      )}
      <ParticipantTable
        handleTableChange={handleTableChange}
        handleWidgetCheckBox={() => {}}
        internalRow={
          viewMode === SiteDetailsMode.EditMode
            ? internalRow
            : roleColumnsForView(internalRow)
        }
        externalRow={
          viewMode === SiteDetailsMode.EditMode
            ? externalRow
            : roleColumnsForView(externalRow)
        }
        userType={userType}
        formData={formData}
        status={status}
        viewMode={viewMode}
        sortControl={{
          manual: false,
          sort: gridSort,
          onSortChange: handleColumnSort,
        }}
        handleAddParticipant={handleAddParticipant}
        selectedRows={selectedRows}
        handleRemoveParticipant={handleRemoveParticipant}
        srVisibilityParcticConfig={srVisibilityParcticConfig}
        handleItemClick={handleItemClick}
      />
      {isDelete && (
        <ModalDialog
          key={v4()}
          label={`Are you sure to ${isDelete ? 'delete' : 'replace'} site participant(s) ?`}
          closeHandler={(response) => {
            if (response) {
              if (isDelete) {
                handleRemoveParticipant(response);
              }
            }
            setIsDelete(false);
          }}
        />
      )}
    </div>
  );
};

export default Participants;

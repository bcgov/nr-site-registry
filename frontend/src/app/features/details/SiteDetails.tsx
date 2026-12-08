import React, { useEffect, useRef, useState } from 'react';
import {
  Outlet,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import CustomLabel from '../../components/simple/CustomLabel';
import PageContainer from '../../components/simple/PageContainer';
import {
  AngleLeft,
  CircleExclamationIconFa,
  ShoppingCartIcon,
  SpinnerIcon,
} from '../../components/common/icon';
import {
  fetchSitesDetails,
  selectSiteDetails,
  selectSiteDetailsFetchStatus,
  selectSiteDetailsLastFetchedSiteId,
  trackedChanges,
  clearTrackChanges,
  siteDetailsMode,
  updateSiteDetailsMode,
  trackChanges,
  fetchSitesInsights,
  updateSiteDetail,
} from '../site/dto/SiteSlice';
import { AppDispatch } from '../../Store';
import NavigationPills from '../../components/navigation/navigationpills/NavigationPills';
import {
  getSiteTabCatalog,
  shouldShowUpdatesTab,
} from './navigation/siteTabCatalog';
import {
  clearPendingEnterEdit,
  decideEditQueryAction,
  hasEditParam,
  hasPendingEnterEdit,
  markPendingEnterEdit,
  stripEditParam,
} from './navigation/editQuery';
import ModalDialog from '../../components/modaldialog/ModalDialog';
import DownloadSitePdfButton from './pdf/DownloadSitePdfButton';
import { useSiteDetailsPdfData } from './pdf/useSiteDetailsPdfData';
import { pdf } from '@react-pdf/renderer';
import SiteDetailsPdf from './pdf/SiteDetailsPdf';
import {
  CancelButton,
  SaveButton,
} from '../../components/simple/CustomButtons';
import {
  ChangeTracker,
  IChangeType,
} from '../../components/common/IChangeType';
import { getFieldLabel, ChangeContext } from '../../helpers/fieldLabelMapper';

import './SiteDetails.css'; // Ensure this import is correct
import { SiteActionBtn, SiteDetailsMode } from './dto/SiteDetailsMode';
import { UserType } from '../../helpers/requests/userType';
import Actions from '../../components/action/Actions';
import { getActionItems } from '../../components/action/ActionsConfig';
import {
  deepFilterByUserAction,
  formatDateWithNoTimzoneName,
  getUser,
  isUserOfType,
  removeProperty,
  showNotification,
  UserRoleType,
  validateForm,
  getAxiosInstance,
  formatDateTime,
} from '../../helpers/utility';
import { addRecentView } from '../dashboard/DashboardSlice';
import {
  fetchSiteParticipants,
  updateSiteParticipants,
} from './participants/ParticipantSlice';
import {
  fetchSiteDisclosure,
  updateSiteDisclosure,
} from './disclosure/DisclosureSlice';
import { addCartItem, resetCartItemAddedStatus } from '../cart/CartSlice';
import { useAuth } from 'react-oidc-context';
import { signInWithReturnUrl } from '../../auth/returnUrl';
import { notifyInfo, notifyError } from '../../components/alert/Alert';
import {
  fetchNotationParticipants,
  updateSiteNotation,
} from './notations/NotationSlice';
import { fetchDocuments, updateSiteDocument } from './documents/DocumentsSlice';
import {
  fetchSnapshots,
  snapshots,
  getFirstSnapshotCreatedDate,
  selectBannerType,
  getBannerType,
} from './snapshot/SnapshotSlice';
import { RequestStatus } from '../../helpers/requests/status';
import {
  fetchBceRegionCd,
  fetchMinistryContact,
  fetchNotationClassCd,
  fetchNotationParticipantRoleCd,
  fetchNotationTypeCd,
  fetchParticipantRoleCd,
  fetchSchedule2ReferenceCd,
  fetchSiteRiskCd,
  fetchSiteStatusCd,
  schedule2ReferenceCdDrpdown,
} from './dropdowns/DropdownSlice';
import BannerDetails from '../../components/banners/BannerDetails';
import {
  getParentBucket,
  getSiteAssociated,
  getSiteDisclosures,
  getSiteDocuments,
  getSiteLandHistories,
  getSiteNoatations,
  getSiteParticipants,
  getSiteSummary,
  resetSaveSiteDetails,
  resetSaveSiteDetailsRequestStatus,
  saveRequestStatus,
  saveSiteDetails,
  setupDocumentsDataForSaving,
  setupLandHistoriesDataForSaving,
  setupNotationDataForSaving,
  setupSiteAssociationDataForSaving,
  setupSiteDisclosureDataForSaving,
  setupSiteIdForSaving,
  setupSiteParticipantDataForSaving,
  setupSiteSummaryForSaving,
} from './SaveSiteDetailsSlice';
import {
  fetchAssociatedSites,
  updateAssociatedSites,
} from './associates/AssociateSlice';
import AddToFolio from '../folios/AddToFolio';
import {
  fetchParcelDescriptionsForApproval,
  fetchPendingAssociatedSites,
  fetchPendingDocumentsForApproval,
  fetchPendingLandUses,
  fetchPendingSiteDisclosure,
  fetchPendingSiteNotationBySiteId,
  fetchPendingSiteParticipantsForApproval,
  fetchPendingSitesDetailsForApproval,
  hasNoPendingUpdates,
  updateRequestStatus,
} from './srUpdates/srUpdatesSlice';
import { fetchLandUseCodes } from './landUses/LandUsesSlice';
import { IFetchParcelDescriptionsParams } from './parcelDescriptions/parcelDescriptionsInterfaces';
import {
  bulkAproveRejectChanges,
  bulkUpdateApproveRejectStatus,
  fetchPendingSiteForSRApproval,
  resetBulkUpdateStatus,
  selectAllSites,
} from './srUpdates/state/srUpdatesTableSlice';
import { Button } from '../../components/button/Button';
import { IFormField } from '../../components/input-controls/IFormField';
import { GetNotationConfig } from './notations/NotationsConfig';
import GetConfig from './participants/ParticipantConfig';
import { GetAssociateConfig } from './associates/AssociateConfig';
import { GetDocumentsConfig } from './documents/DocumentsConfig';
import { UserActionEnum } from '../../common/userActionEnum';
import { SRApprovalStatusEnum } from '../../common/srApprovalStatusEnum';
import {
  createObject,
  deleteObject,
  setFilePublic,
  updateObject,
} from './documents/DocumentEndpoints';
import { HttpStatusCode } from '../../common/httpStatusCode';
import { GetSummaryConfig } from './summary/SummaryConfig';
import { siteDisclosureConfig } from './disclosure/DisclosureConfig';
import DeleteSiteModal from './DeleteSiteModal';
import { GRAPHQL } from '../../helpers/endpoints';
import { print } from 'graphql';
import { DELETE_SITE_MUTATION } from '../site/graphql/DeleteSite';
import { getLandUseColumns } from './landUses/LandUseColumnConfiguration';

const SiteDetails = () => {
  const { disclosureStatementConfigEditMode, disclosureCommentsConfig } =
    siteDisclosureConfig(useSelector(schedule2ReferenceCdDrpdown)?.data);
  const auth = useAuth();
  const isUnauthenticated = auth?.user == null;
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath =
    location.state?.fromPath || location.state?.fromLabel || 'Search'; // Default to "search" if no state is passed
  const fromScreen = location.state?.fromLabel || 'Search'; // Default to "Unknown Screen" if no state is passed
  const fromPathRef = useRef(fromPath);
  const fromScreenRef = useRef(fromScreen);
  const lastUnavailableToastSiteIdRef = useRef<string | null>(null);
  const loggedInUser = getUser();
  // TODO: this is for future use when we support automatic flow of creating new site for specific application.
  // We need applicationid and newly created siteId to fill cats db  in order to keep both application in sync.
  const [searchParams] = useSearchParams();
  const dispatch = useDispatch<AppDispatch>();

  // TODO: For future use when we support automatic flow of creating new site for specific application.
  const applicationId = searchParams.get('applicationId');

  const mode = useSelector(siteDetailsMode);
  const details = useSelector(selectSiteDetails);
  const siteDetailsFetchStatus = useSelector(selectSiteDetailsFetchStatus);
  const siteDetailsLastFetchedSiteId = useSelector(
    selectSiteDetailsLastFetchedSiteId,
  );
  const bulkApproveRejectStatus = useSelector(bulkUpdateApproveRejectStatus);
  const hasNoPendingUpdatesFromState = useSelector(hasNoPendingUpdates);
  const srUpdates = useSelector(selectAllSites);
  const snapshot = useSelector(snapshots);
  const snapshotTakenDate = useSelector(getFirstSnapshotCreatedDate);
  const bannerType = useSelector(selectBannerType);
  const savedChanges = useSelector(trackedChanges);
  const siteNotation = useSelector(getSiteNoatations);
  const siteSummary = useSelector(getSiteSummary);
  const siteLandUses = useSelector(getSiteLandHistories);
  const siteDisclosure = useSelector(getSiteDisclosures);
  const sitePartics = useSelector(getSiteParticipants);
  const siteAssocs = useSelector(getSiteAssociated);
  const siteDocuments = useSelector(getSiteDocuments);
  const parentBucket = useSelector(getParentBucket);
  const srUpdateRequestStatus = useSelector(updateRequestStatus);
  const saveSiteDetailsRequestStatus = useSelector(saveRequestStatus);

  const { notationFormRowEditMode, notationColumnInternal } =
    GetNotationConfig();
  const { participantColumnInternal } = GetConfig();
  const { associateColumnInternal } = GetAssociateConfig();
  const { documentFormRowsEditMode } = GetDocumentsConfig();
  const { createSiteFormRows, summaryFormRows } = GetSummaryConfig();
  const landUseFormRows = getLandUseColumns();

  const [errorList, setErrorList] = useState<any[]>([]);
  const [confirmSiteReview, SetConfirmSiteReview] = useState<Boolean | null>(
    null,
  );
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [navComponents, SetNavComponents] = useState<any[]>();
  const [isVisible, setIsVisible] = useState(false);
  const [edit, setEdit] = useState(false);
  const [save, setSave] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [userType, setUserType] = useState<UserType | null>(null);
  const [viewMode, setViewMode] = useState(SiteDetailsMode.ViewOnlyMode);
  const [isLoading, setIsLoading] = useState(true);
  const [siteDetailsForSRMode, SetSiteDetailsForSRMode] = useState(details);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set(),
  );

  const { fetchForPdf, isSiteReady } = useSiteDetailsPdfData();

  const userActions = [UserActionEnum.added, UserActionEnum.updated];

  useEffect(() => {
    SetNavComponents(getSiteTabCatalog(false));
  }, [auth.user]);

  useEffect(() => {
    SetNavComponents(
      getSiteTabCatalog(
        shouldShowUpdatesTab({
          hasPendingUpdates: !hasNoPendingUpdatesFromState,
          mode: viewMode,
        }),
      ),
    );
  }, [hasNoPendingUpdatesFromState]);

  useEffect(() => {
    if (
      saveSiteDetailsRequestStatus === RequestStatus.success ||
      saveSiteDetailsRequestStatus === RequestStatus.failed
    ) {
      if (saveSiteDetailsRequestStatus === RequestStatus.success) {
        dispatch(
          fetchSitesInsights({
            siteId: id ?? '',
            showPending: userType === UserType.Internal,
          }),
        );
        dispatch(fetchSitesDetails({ siteId: id ?? '', showPending: false }));
        dispatch(resetSaveSiteDetails(null));
        dispatch(clearTrackChanges(null));
        dispatch(updateSiteDetailsMode(SiteDetailsMode.ViewOnlyMode));
        setEdit(false);
        clearPendingEnterEdit();
        if (id) checkForRecordsPendingReview(id);
      } else {
        // dont close edit mode
      }

      showNotification(
        saveSiteDetailsRequestStatus,
        'Changes saved successfully',
        'System error prevented changes from being saved.',
      );
      dispatch(resetSaveSiteDetailsRequestStatus(null));
    } else {
      // do nothing
    }
  }, [saveSiteDetailsRequestStatus]);

  useEffect(() => {
    if (
      bulkApproveRejectStatus === RequestStatus.success ||
      bulkApproveRejectStatus === RequestStatus.failed
    ) {
      if (bulkApproveRejectStatus === RequestStatus.success) {
        dispatch(resetBulkUpdateStatus(null));
        dispatch(updateSiteDetailsMode(SiteDetailsMode.ViewOnlyMode));
        setEdit(false);
        if (id) checkForRecordsPendingReview(id);
      } else if (bulkApproveRejectStatus === RequestStatus.failed) {
        // dont close edit mode
        dispatch(resetBulkUpdateStatus(null));
      }

      showNotification(
        bulkApproveRejectStatus,
        'Successfully updated site review',
        'Failed to update site review',
      );
    } else {
      // do nothing
    }
  }, [bulkApproveRejectStatus]);

  const onClickBackButton = () => {
    navigate(`/${fromPathRef.current.replace(/\s+/g, '').toLowerCase()}`);
  };

  useEffect(() => {
    SetSiteDetailsForSRMode(details);
    if (details && details.id === id) {
      handleAddRecentView(details);
    }
  }, [details]);

  const lastScrollY = useRef(0);
  const isVisibleRef = useRef(false); // track visibility without triggering re-renders
  useEffect(() => {
    const thresholdShow = 100; // show header only after scrolling past 100px
    const thresholdHide = 30; // hide header only when scrolling up to < 30px

    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      // Always hide at the top
      if (currentScrollY <= 5) {
        if (isVisibleRef.current) {
          setIsVisible(false);
          isVisibleRef.current = false;
        }
        lastScrollY.current = currentScrollY;
        return;
      }

      const scrollingDown = currentScrollY > lastScrollY.current;
      const scrollingUp = currentScrollY < lastScrollY.current;

      if (
        scrollingDown &&
        currentScrollY > thresholdShow &&
        !isVisibleRef.current
      ) {
        setIsVisible(true);
        isVisibleRef.current = true;
      }

      if (
        scrollingUp &&
        currentScrollY < thresholdHide &&
        isVisibleRef.current
      ) {
        setIsVisible(false);
        isVisibleRef.current = false;
      }

      lastScrollY.current = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (
      isUserOfType(UserRoleType.CLIENT) ||
      isUserOfType(UserRoleType.PUBLIC)
    ) {
      setUserType(UserType.External);
    } else if (
      isUserOfType(UserRoleType.INTERNAL) ||
      isUserOfType(UserRoleType.SR)
    ) {
      setUserType(UserType.Internal);
    }
  }, [loggedInUser]);

  useEffect(() => {
    if (!id?.trim()) return;
    if (siteDetailsFetchStatus !== RequestStatus.success) return;
    if (siteDetailsLastFetchedSiteId !== id) return;
    if (details) return;

    const shouldRedirectExternalOrUnauthenticated =
      userType === UserType.External ||
      (isUnauthenticated && userType !== UserType.Internal);

    if (!shouldRedirectExternalOrUnauthenticated) return;

    // Cart and purchases details: do not auto-redirect (user can use back / cart / purchases UI).
    const isPurchasedSiteView =
      location.pathname.includes('/site/cart/site/details/') ||
      location.pathname.includes('/site-details/site/details/');
    if (isPurchasedSiteView) return;

    if (lastUnavailableToastSiteIdRef.current !== id) {
      notifyInfo(
        'This site is private or unavailable. You have been returned to Search.',
        'Site unavailable',
      );
      lastUnavailableToastSiteIdRef.current = id;
    }
    navigate('/search', { replace: true });
  }, [
    id,
    details,
    siteDetailsFetchStatus,
    siteDetailsLastFetchedSiteId,
    userType,
    isUnauthenticated,
    location.pathname,
    navigate,
  ]);

  useEffect(() => {
    setViewMode(mode);
    SetNavComponents(
      getSiteTabCatalog(
        shouldShowUpdatesTab({
          hasPendingUpdates: !hasNoPendingUpdatesFromState,
          mode,
        }),
      ),
    );
  }, [mode]);

  useEffect(() => {
    dispatch(updateSiteDetailsMode(SiteDetailsMode.ViewOnlyMode));
    dispatch(
      fetchPendingSiteForSRApproval({
        searchParam: { id: id ?? '' },
        page: 1,
        pageSize: 5,
      }),
    );
  }, []);

  useEffect(() => {
    const shouldApplyEditQuery =
      hasEditParam(location.search) || hasPendingEnterEdit(location.pathname);

    if (!shouldApplyEditQuery) {
      clearPendingEnterEdit();
      return;
    }

    const decision = decideEditQueryAction({
      userType,
      hasSiteId: Boolean(id?.trim()),
    });

    if (decision.action === 'noop') {
      return;
    }

    if (decision.action === 'enterEdit') {
      setEdit(true);
      setViewMode(SiteDetailsMode.EditMode);
      dispatch(updateSiteDetailsMode(SiteDetailsMode.EditMode));
      markPendingEnterEdit(location.pathname);
    } else {
      clearPendingEnterEdit();
    }

    if (hasEditParam(location.search)) {
      const nextSearch = stripEditParam(location.search);
      if (nextSearch !== location.search) {
        navigate(
          { pathname: location.pathname, search: nextSearch },
          { replace: true },
        );
      }
    }
  }, [userType, id, location.pathname, location.search, navigate, dispatch]);

  // NEEDS TO FETCH DATA BASED ON CONDITION WHEATHER IT IS EXTERNAL USER OR INTERNAL USER
  // BY DOING THIS WE CAN STOP UNNECCESSARY CALL TO DATABASE
  // THERE ARE SOME CALLS WHICH MAY NOT REQUIRED ON DETAILS PAGE.
  useEffect(() => {
    setIsLoading(true); // Set loading state to true before starting API calls
    dispatch(resetSaveSiteDetails(null));
    dispatch(updateSiteDetail(null));
    fetchAllDropdownDetails();
    if (!!id?.trim()) {
      checkForRecordsPendingReview(id);
      dispatch(setupSiteIdForSaving(id));
      dispatch(
        fetchSitesInsights({
          siteId: id ?? '',
          showPending: userType === UserType.Internal,
        }),
      );
      if (auth.user !== null) {
        Promise.all([
          dispatch(fetchSnapshots(id ?? '')),
          userType === UserType.External
            ? dispatch(getBannerType(id ?? ''))
            : Promise.resolve(),

          dispatch(
            fetchSiteParticipants({ siteId: id ?? '', showPending: false }),
          ),
          dispatch(
            fetchNotationParticipants({ siteId: id ?? '', showPending: false }),
          ),
          dispatch(fetchDocuments({ siteId: id ?? '', showPending: false })),
          dispatch(
            fetchAssociatedSites({ siteId: id ?? '', showPending: false }),
          ),
          dispatch(
            fetchSiteDisclosure({ siteId: id ?? '', showPending: false }),
          ),
          // should be based on condition for External and Internal User.
          dispatch(fetchSitesDetails({ siteId: id ?? '', showPending: false })),
        ])
          .then(() => {
            setIsLoading(false); // Set loading state to false after all API calls are resolved
          })
          .catch((error) => {
            console.error('Error fetching data:', error);
          });
      } else {
        dispatch(fetchSitesDetails({ siteId: id ?? '', showPending: false }))
          .then(() => {
            setIsLoading(false); // Set loading state to false after all API calls are resolved
          })
          .catch((error) => {
            console.error('Error fetching data:', error);
          });
      }
    } else {
      if (userType === UserType.Internal && auth.user !== null) {
        resetSite();
        setEdit(true);
        setViewMode(SiteDetailsMode.EditMode);
        dispatch(updateSiteDetailsMode(SiteDetailsMode.EditMode));
      }
    }
  }, [id, userType]);

  useEffect(() => {
    if (!id?.trim() || isLoading) {
      return;
    }
    // Wait until the fetch for this id has finished. Clearing details on
    // in-place associated-site navigation must not toast "not found".
    if (siteDetailsFetchStatus !== RequestStatus.success) {
      return;
    }
    if (siteDetailsLastFetchedSiteId !== id) {
      return;
    }
    if (details) {
      return;
    }

    showNotification(
      RequestStatus.failed,
      '',
      `Site ${id} was not found or has been deleted.`,
      'Site Not Found',
    );
    navigate('/search');
  }, [
    id,
    isLoading,
    details,
    siteDetailsFetchStatus,
    siteDetailsLastFetchedSiteId,
    navigate,
  ]);

  useEffect(() => {
    if (srUpdateRequestStatus === RequestStatus.success) {
      if (id) {
        Promise.all([
          dispatch(fetchSitesDetails({ siteId: id ?? '', showPending: false })),
        ])
          .then(() => {
            setIsLoading(false); // Set loading state to false after all API calls are resolved
          })
          .catch((error) => {
            console.error('Error fetching data:', error);
          });
      }
    }
  }, [srUpdateRequestStatus]);

  const resetSite = () => {
    dispatch(clearTrackChanges(null));
    dispatch(updateSiteParticipants([]));
    dispatch(updateSiteNotation([]));
    dispatch(updateSiteDocument([]));
    dispatch(updateSiteDisclosure([]));
    dispatch(updateAssociatedSites([]));
    dispatch(updateSiteDetail(null));
  };

  const fetchAllDropdownDetails = async () => {
    dispatch(fetchMinistryContact('EMP'));
    dispatch(fetchNotationClassCd());
    dispatch(fetchNotationTypeCd());
    dispatch(fetchNotationParticipantRoleCd());
    dispatch(fetchParticipantRoleCd());
    dispatch(fetchSiteRiskCd());
    dispatch(fetchSiteStatusCd());
    dispatch(fetchBceRegionCd());
    dispatch(fetchSchedule2ReferenceCd());
  };

  const checkForRecordsPendingReview = (siteId: string) => {
    if (siteId && siteId !== '' && isUserOfType(UserRoleType.SR)) {
      const params: IFetchParcelDescriptionsParams = {
        siteId: parseInt(siteId),
        page: 1,
        pageSize: 1000,
        searchParam: '',
        sortBy: '',
        sortByDir: '',
        showPending: true,
      };

      Promise.all([
        dispatch(
          fetchPendingSitesDetailsForApproval({ siteId, showPending: true }),
        ),

        dispatch(
          fetchPendingSiteNotationBySiteId({ siteId, showPending: true }),
        ),
        dispatch(
          fetchPendingSiteParticipantsForApproval({
            siteId,
            showPending: true,
          }),
        ),

        dispatch(
          fetchPendingLandUses({
            siteId,
            searchTerm: '',
            sortDirection: 'ASC',
            showPending: true,
          }),
        ),

        dispatch(
          fetchPendingDocumentsForApproval({ siteId, showPending: true }),
        ),

        dispatch(fetchPendingSiteDisclosure({ siteId, showPending: true })),

        dispatch(fetchPendingAssociatedSites({ siteId, showPending: true })),

        dispatch(fetchLandUseCodes()),

        dispatch(fetchParcelDescriptionsForApproval(params)),
      ]);
    }
  };

  const groupChangesByContextAndType = (changes: any[]) => {
    const grouped: { [key: string]: any[] } = {};
    changes.forEach((item) => {
      const key = `${item.changeType}-${item.context || ''}`;
      if (!grouped[key]) {
        grouped[key] = [];
      }
      grouped[key].push(item);
    });
    return grouped;
  };

  const toggleSection = (key: string) => {
    setExpandedSections((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(key)) {
        newSet.delete(key);
      } else {
        newSet.add(key);
      }
      return newSet;
    });
  };

  const handleItemClick = async (value: string) => {
    switch (value) {
      case SiteDetailsMode.EditMode:
        setEdit(true);
        setViewMode(SiteDetailsMode.EditMode);
        dispatch(updateSiteDetailsMode(SiteDetailsMode.EditMode));
        break;
      case SiteDetailsMode.SRMode:
        setEdit(true);
        setViewMode(SiteDetailsMode.SRMode);
        dispatch(updateSiteDetailsMode(SiteDetailsMode.SRMode));
        break;
      case SiteDetailsMode.ViewOnlyMode:
        setEdit(false);
        setViewMode(SiteDetailsMode.ViewOnlyMode);
        dispatch(updateSiteDetailsMode(SiteDetailsMode.ViewOnlyMode));
        break;
      case SiteActionBtn.ApproveAll:
        setEdit(false);
        SetConfirmSiteReview(true);
        break;
      case SiteActionBtn.RejectAll:
        setEdit(false);
        SetConfirmSiteReview(false);
        break;
      case SiteActionBtn.DELETE_SITE:
        setShowDeleteModal(true);
        break;
      case SiteActionBtn.DOWNLOAD_PDF:
        handleDownloadPdf();
        break;
      case SiteActionBtn.SAVE:
        const errors = await validateSiteForms();
        if (errors.length > 0) {
          setErrorList(errors);
          setHasError(true);
          setSave(false);
        } else {
          setErrorList([]);
          setHasError(false);
          setSave(true);
        }
        break;
      case SiteActionBtn.CANCEL:
        if (!id?.trim()) {
          navigate(-1);
        } else {
          handleCancelButton();
        }
        break;
      default:
        break;
    }
  };

  const validateSiteForms = async () => {
    try {
      // Run all validation functions in parallel using Promise.all
      const [
        siteNotationErrors,
        siteParticErrors,
        siteDocErrors,
        siteAssocErrors,
        siteDisclosureErrors,
        siteSummaryErrors,
        siteLandUsesErrors,
      ] = await Promise.all([
        validateNotationsForm(),
        validateSiteParticipantForm(),
        validateSiteDocumentsForm(),
        validateAssociatedSitesForm(),
        validateSiteDisclosureForm(),
        validateSiteSummaryForm(),
        validateSiteLandUsesForm(),
      ]);

      // Combine all errors into one list
      const errors = [
        ...siteNotationErrors,
        ...siteParticErrors,
        ...siteDocErrors,
        ...siteAssocErrors,
        ...(siteDisclosureErrors || []), // Type assertion if siteDisclosureErrors can be undefined
        ...siteSummaryErrors,
        ...siteLandUsesErrors,
      ];
      // You can now use `allErrors` for further processing
      return errors;
    } catch (error) {
      return []; // Return empty array in case of error to avoid breaking further logic
    }
  };

  const validateSiteLandUsesForm = async () => {
    try {
      if (siteLandUses?.length > 0) {
        const landUseTable: IFormField[][] = [
          landUseFormRows
            .map((column) => column.displayType)
            .filter(
              (displayType): displayType is IFormField =>
                displayType !== undefined,
            ),
        ];
        let updatedSiteLandUses = deepFilterByUserAction(
          siteLandUses,
          userActions,
          'userAction',
        );
        const errors = validateForm(
          landUseTable,
          updatedSiteLandUses,
          'Land Uses',
        );
        if (errors?.length > 0) {
          return errors;
        } else {
          updatedSiteLandUses = removeProperty(updatedSiteLandUses, 'position');
          dispatch(setupLandHistoriesDataForSaving(updatedSiteLandUses));
          return [];
        }
      } else {
        return [];
      }
    } catch (error) {
      console.error(error);
      return [];
    }
  };

  const validateSiteSummaryForm = async () => {
    try {
      if (siteSummary && Object.keys(siteSummary).length > 0) {
        const errors = validateForm(
          !id?.trim() ? createSiteFormRows : summaryFormRows,
          siteSummary,
          'Site Summary',
        );
        if (errors?.length > 0) {
          return errors;
        } else {
          return [];
        }
      } else {
        return [];
      }
    } catch (error) {
      console.error(error);
      return [];
    }
  };

  const validateSiteDocumentsForm = async () => {
    try {
      if (siteDocuments?.length > 0) {
        let updatedSiteDocs = deepFilterByUserAction(siteDocuments, [
          ...userActions,
          UserActionEnum.deleted,
        ]);
        const errors = validateForm(
          documentFormRowsEditMode,
          updatedSiteDocs,
          'Documents',
        );
        if (errors?.length > 0) {
          return errors;
        } else {
          updatedSiteDocs = removeProperty(updatedSiteDocs, 'position');
          dispatch(setupDocumentsDataForSaving(updatedSiteDocs));
          return [];
        }
      } else {
        return [];
      }
    } catch (error) {
      console.error(error);
      return [];
    }
  };

  const validateAssociatedSitesForm = async () => {
    try {
      if (siteAssocs?.length > 0) {
        const associatedSiteTable: IFormField[][] = [
          associateColumnInternal
            .map((column) => column.displayType)
            .filter(
              (displayType): displayType is IFormField =>
                displayType !== undefined,
            ),
        ];
        let updatedSiteAssocs = deepFilterByUserAction(siteAssocs, userActions);
        const errors = validateForm(
          associatedSiteTable,
          updatedSiteAssocs,
          'Associated Sites',
        );
        if (errors?.length > 0) {
          return errors;
        } else {
          updatedSiteAssocs = removeProperty(updatedSiteAssocs, 'position');
          dispatch(setupSiteAssociationDataForSaving(updatedSiteAssocs));
          return [];
        }
      } else {
        return [];
      }
    } catch (error) {
      console.error(error);
      return [];
    }
  };

  const validateSiteParticipantForm = async () => {
    try {
      if (sitePartics?.length) {
        const siteParticipantTable: IFormField[][] = [
          participantColumnInternal
            .map((column) => column.displayType)
            .filter(
              (displayType): displayType is IFormField =>
                displayType !== undefined,
            ),
        ];
        let updatedSitePartics = deepFilterByUserAction(
          sitePartics,
          userActions,
        );
        const errors = validateForm(
          siteParticipantTable,
          updatedSitePartics,
          'Site Participant',
        );
        if (errors?.length > 0) {
          return errors;
        } else {
          updatedSitePartics = removeProperty(updatedSitePartics, 'position');
          dispatch(setupSiteParticipantDataForSaving(updatedSitePartics));
          return [];
        }
      } else {
        return [];
      }
    } catch (error) {
      console.error(error);
      return [];
    }
  };

  const validateSiteDisclosureForm = async () => {
    try {
      if (siteDisclosure.length > 0) {
        let updatedSiteDisclosure = deepFilterByUserAction(siteDisclosure, [
          ...userActions,
          UserActionEnum.deleted,
        ]);

        if (
          !updatedSiteDisclosure ||
          Object.keys(updatedSiteDisclosure).length === 0
        ) {
          return [];
        }

        const siteDisclosureErrors: any[] = [];
        const errors = validateForm(
          [...disclosureStatementConfigEditMode, ...disclosureCommentsConfig],
          updatedSiteDisclosure,
          'Site Disclosure',
        );
        if (errors?.length > 0) {
          siteDisclosureErrors.push(...errors);
        }

        (updatedSiteDisclosure ?? []).forEach(
          (disclosure: any, index: number) => {
            const { dateCompleted, siteRegDateRecd, id } = disclosure ?? {};

            // ── Existing: date range validation ──────────────────────────────
            if (dateCompleted && siteRegDateRecd) {
              if (new Date(dateCompleted) < new Date(siteRegDateRecd)) {
                siteDisclosureErrors.push({
                  label: 'Site Disclosure',
                  errorMessage: `Site Disclosure [${index + 1}] Date Completed must be equal to or greater than Date Received by Site Registrar.`,
                });
              }
            }

            // ── New: duplicate dateCompleted check against full original list ─
            if (dateCompleted) {
              const normalizedUpdatedDate = new Date(dateCompleted)
                .toISOString()
                .split('T')[0];

              // Find where this item sits in the original list
              const selfOriginalIndex = siteDisclosure.findIndex(
                (d: any) => d?.id === id,
              );

              siteDisclosure.forEach(
                (originalDisclosure: any, originalIndex: number) => {
                  // Skip itself and entries before it to avoid reporting A↔B and B↔A
                  if (originalIndex <= selfOriginalIndex) return;

                  const originalDateCompleted =
                    originalDisclosure?.dateCompleted;
                  if (!originalDateCompleted) return;

                  const normalizedOriginalDate = new Date(originalDateCompleted)
                    .toISOString()
                    .split('T')[0];

                  if (normalizedUpdatedDate === normalizedOriginalDate) {
                    siteDisclosureErrors.push({
                      label: 'Site Disclosure',
                      errorMessage: `Site Disclosure [${selfOriginalIndex + 1}] has the same Date Completed as Site Disclosure [${originalIndex + 1}].`,
                    });
                  }
                },
              );
            }
          },
        );

        if (siteDisclosureErrors?.length > 0) {
          return siteDisclosureErrors;
        } else {
          updatedSiteDisclosure = removeProperty(
            updatedSiteDisclosure,
            'position',
          );
          updatedSiteDisclosure = removeProperty(
            updatedSiteDisclosure,
            'description',
          );
          updatedSiteDisclosure = (updatedSiteDisclosure ?? []).map(
            (disclosure: any) => {
              const original = siteDisclosure.find(
                (item: any) => item?.id === disclosure?.id,
              );
              return {
                ...disclosure,
                questionGroups: original?.questionGroups ?? [],
              };
            },
          );
          updatedSiteDisclosure = [
            'siteProfileQA',
            'historicalQuestionsApply',
            'owners',
            'pids',
            'latitude',
            'longitude',
            'localAuthorityName',
            'localAuthorityAgency',
            'localAuthorityAddress',
            'localAuthorityEmail',
            'localAuthorityPhone',
            'localAuthorityFax',
            'regionalWasteManagerPhone',
            'regionalWasteManagerFax',
          ].reduce(
            (disclosures, property) => removeProperty(disclosures, property),
            updatedSiteDisclosure,
          );
          dispatch(setupSiteDisclosureDataForSaving(updatedSiteDisclosure));
          return [];
        }
      }
    } catch (error) {
      console.error(error);
      return [];
    }
  };
  const validateNotationsForm = async () => {
    try {
      // Run both validations in parallel and wait for them to finish
      if (siteNotation?.length > 0) {
        // First filter the notations based on user actions to get the updated notations
        // We want to include notations that are added, updated, deleted, or restored
        // in the validation process, but we will handle the deleted notations differently in the validation functions.
        let updatedSiteNotations = deepFilterByUserAction(siteNotation, [
          ...userActions,
          UserActionEnum.deleted,
          UserActionEnum.restored,
        ]);

        const [notationErrors, notationParticipantErrors] = await Promise.all([
          validateNotations(updatedSiteNotations), // Async function handling Notation validation
          validateNotationParticipants(updatedSiteNotations), // Async function handling Notation Participant validation
        ]);
        // Combine and return the errors from both functions
        const siteNotationErrors = [
          ...notationErrors,
          ...notationParticipantErrors,
        ];
        if (siteNotationErrors.length > 0) {
          return siteNotationErrors;
        } else {
          updatedSiteNotations = removeProperty(
            updatedSiteNotations,
            'position',
          );
          dispatch(setupNotationDataForSaving(updatedSiteNotations));
          return [];
        }
      } else {
        return [];
      }
    } catch (error) {
      console.error(error);
      return [];
    }
  };

  const validateNotations = async (updatedSiteNotations: any) => {
    try {
      // Directly return the result of validateForm if it's not async
      return validateForm(
        notationFormRowEditMode,
        updatedSiteNotations,
        'Notation',
        // Pass the additional parameter to exclude deleted notations from validation
        // and keep them for saving. We can pass the single parameter or multiple parameters
        // as needed for different contexts. In this case, we want to exclude deleted notations from validation,
        // but we still want to include them in the data sent for saving, so we pass the UserActionEnum.deleted
        // as a parameter to indicate that notations with this userAction should be excluded from validation
        // but included in saving.
        {
          fields: 'apiAction',
          values: [UserActionEnum.deleted, UserActionEnum.restored],
        },
      );
    } catch (error) {
      console.error(error);
      return [];
    }
  };

  const validateNotationParticipants = async (updatedSiteNotations: any) => {
    try {
      const notationParticipantTable: IFormField[][] = [
        notationColumnInternal
          .map((column) => column.displayType)
          .filter(
            (displayType): displayType is IFormField =>
              displayType !== undefined,
          ),
      ];

      const notationParticipantErrors: any[] = [];

      //Pre-map siteNotation for quick access in loop
      const siteNotationMap = new Map(
        (siteNotation ?? []).map((n: any) => [n.id, n]),
      );

      for (const [index, notation] of updatedSiteNotations?.entries()) {
        const originalNotation: any = siteNotationMap.get(notation.id);
        if (originalNotation?.apiAction === UserActionEnum.deleted) {
          continue; // Skip deleted notations
        }

        const originalParticipants =
          originalNotation?.notationParticipant || [];
        const updatedParticipants = notation?.notationParticipant || [];

        //Build lookup sets
        const deletedIds = new Set(
          updatedParticipants
            .filter((p: any) => p.apiAction === UserActionEnum.deleted)
            .map((p: any) => p.eventParticId),
        );

        const addedCount = updatedParticipants.filter(
          (p: any) => p.apiAction === UserActionEnum.added,
        ).length;

        // Count remaining
        const remainingCount = originalParticipants.reduce(
          (count: number, orig: any) =>
            deletedIds.has(orig.eventParticId) ? count : count + 1,
          0,
        );

        const numOfNotationParticipants = remainingCount + addedCount;

        // Skip participant validation for deleted or restored notations since they can be in any state (including having zero participants) and it's not a requirement for them to have participants to be valid.
        // We will still validate participants for notations that are being added or updated, and we will validate all participants for those notations, including any that are marked for deletion,
        // because we want to ensure that the data is valid even if the user has marked it for deletion (in case they change their mind and restore it, or in case of accidental deletion).
        const skipAtLeastOneParticipantValidation =
          notation?.apiAction === UserActionEnum.deleted ||
          notation?.apiAction === UserActionEnum.restored;
        // Must have at least one
        if (
          numOfNotationParticipants === 0 &&
          !skipAtLeastOneParticipantValidation
        ) {
          notationParticipantErrors.push({
            label: `Notation Participants`,
            errorMessage: `Notation [${notation?.position + 1}] Atleast one Notation Participant is required.`,
          });
        }

        //Validation loop (unchanged logic, just faster access)
        if (updatedParticipants.length > 0) {
          for (const notationParticipant of updatedParticipants) {
            const errors = validateForm(
              notationParticipantTable,
              notationParticipant,
              `Notation [${notation?.position + 1}] Notation Participant [${notationParticipant?.position + 1}]`,
              {
                fields: 'apiAction',
                values: [UserActionEnum.deleted, UserActionEnum.restored],
              },
            );

            notationParticipantErrors.push(...errors);
          }
        }
      }

      return notationParticipantErrors;
    } catch (error) {
      console.error(error);
      return [];
    }
  };

  const handleCancelButton = () => {
    dispatch(updateSiteDetailsMode(SiteDetailsMode.ViewOnlyMode));
    dispatch(clearTrackChanges({}));
    dispatch(resetSaveSiteDetails(null));
    setSave(false);
    setHasError(false);
    setEdit(false);
    clearPendingEnterEdit();
  };

  const handleAddRecentView = async (details: any) => {
    try {
      if (details) {
        await dispatch(
          addRecentView({
            userId: loggedInUser?.profile.preferred_username ?? '',
            siteId: details.id,
            address: details.addrLine_1,
            city: details.city,
            generalDescription: details.generalDescription,
            whenUpdated: new Date(details.whenUpdated),
          }),
        );
      }
    } catch (error) {
      throw error;
    }
  };
  const handleAddToCart = () => {
    dispatch(resetCartItemAddedStatus);
    if (loggedInUser === null) {
      signInWithReturnUrl(auth);
    } else {
      dispatch(resetCartItemAddedStatus(null));
      dispatch(
        addCartItem([
          {
            siteId: details.id,
            price: 200.11,
          },
        ]),
      ).unwrap();
    }
  };

  const handleDeleteSite = async () => {
    try {
      const response = await getAxiosInstance().post(GRAPHQL, {
        operationName: 'DeleteSite',
        query: print(DELETE_SITE_MUTATION),
        variables: {
          input: {
            siteId: id,
          },
        },
      });

      const result = response.data?.data?.deleteSite;

      if (result?.success) {
        showNotification(
          RequestStatus.success,
          `Site ${id} has been successfully deleted`,
          '',
        );
        setShowDeleteModal(false);
        navigate('/search');
      } else {
        showNotification(
          RequestStatus.failed,
          'Failed to delete site',
          result?.message || 'An error occurred while deleting the site',
        );
      }
    } catch (error: any) {
      console.error('Error deleting site:', error);
      showNotification(
        RequestStatus.failed,
        'Failed to delete site',
        error?.message || 'An unexpected error occurred',
      );
    }
  };

  const getActionItemsToRender = () => {
    let userTypeSR: boolean = isUserOfType(UserRoleType.SR) ?? false;
    let includeSRApprovalActions =
      userTypeSR &&
      !hasNoPendingUpdatesFromState &&
      viewMode !== SiteDetailsMode.EditMode;
    const canDownloadPdf = isSiteReady && !!id;
    return getActionItems(includeSRApprovalActions, userTypeSR, canDownloadPdf);
  };

  if (id && (isLoading || snapshot.status === RequestStatus.loading)) {
    return (
      <div className="loading-overlay">
        <div className="spinner-container">
          <SpinnerIcon data-testid="loading-spinner" className="site-fa-spin" />
        </div>
      </div>
    );
  }

  if (snapshot.status === RequestStatus.failed)
    return <div>Error: {snapshot.error || 'Failed to load data'}</div>;

  const handleDownloadPdf = async () => {
    notifyInfo('Please wait generating PDF report', 'PDF');
    try {
      const data = await fetchForPdf();
      const blob = await pdf(<SiteDetailsPdf data={data} />).toBlob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `site-${data.site?.id ?? 'details'}.pdf`;
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      notifyError('Failed to generate PDF. Please try again.', 'PDF Error');
    }
  };

  const renderOptionsForExternalUser = () => {
    if (
      viewMode === SiteDetailsMode.ViewOnlyMode &&
      userType === UserType.External
    ) {
      return (
        <>
          <div className="d-block d-sm-none">
            <Actions
              label="Actions"
              items={[
                { label: 'Add To Cart', value: 'cart' },
                <AddToFolio
                  selectedSiteIds={[id || '']}
                  triggerElement={<span>Add to Folio</span>}
                />,
              ]}
              onItemClick={(value) => {
                if (value === 'cart') {
                  handleAddToCart();
                }
              }}
            />
          </div>
          <div className="d-none d-sm-block">
            <div className="d-flex gap-2">
              {id && (
                <div>
                  <AddToFolio selectedSiteIds={[id]} label="Add to Folio" />
                </div>
              )}
              <div
                className="d-flex btn-cart align-items-center "
                onClick={() => handleAddToCart()}
              >
                <ShoppingCartIcon className="btn-icon" />
                <span className="btn-cart-lbl"> Add to Cart</span>
              </div>
            </div>
          </div>
        </>
      );
    }
  };

  const handleSiteSRVisiblity = (event: any) => {
    SetSiteDetailsForSRMode({
      ...siteDetailsForSRMode,
      srAction:
        event?.target?.checked === true
          ? SRApprovalStatusEnum.Public
          : SRApprovalStatusEnum.Private,
    });
    dispatch(
      updateSiteDetail({
        ...details,
        srAction:
          event?.target?.checked === true
            ? SRApprovalStatusEnum.Public
            : SRApprovalStatusEnum.Private,
      }),
    );
    dispatch(
      setupSiteSummaryForSaving({
        ...details,
        apiAction: UserActionEnum.updated,
        userAction: UserActionEnum.updated,
        srAction:
          event?.target?.checked === true
            ? SRApprovalStatusEnum.Public
            : SRApprovalStatusEnum.Private,
      }),
    );

    const tracker = new ChangeTracker(
      IChangeType.Modified,
      getFieldLabel('srValue'),
      ChangeContext.SITE,
    );
    dispatch(trackChanges(tracker.toPlainObject()));
  };

  const saveSiteDocumentData = async () => {
    try {
      if (siteDocuments?.length > 0) {
        // Create an array of promises that will resolve when the deletion and object creation is done
        const updatedDocumentsPromises = siteDocuments.map(
          async (document: any) => {
            if (document?.apiAction === UserActionEnum.added) {
              const objRes = await createObject(
                parentBucket?.bucketId,
                document?.file,
              );
              if (objRes?.status === HttpStatusCode.CONFLICT) {
                setHasError(true);
                errorList.push({
                  errorMessage: `${document?.title} is already exists. Same file name is deleted by someone in past. Please change the name of file.`,
                });
                return document;
              } else {
                // Create the updated document object
                const updatedSiteDocument = {
                  ...document,
                  bucketId: parentBucket?.bucketId,
                  objectId: objRes?.id,
                };

                // Delete the file from the document object
                delete updatedSiteDocument.file;

                // Return the updated document
                return updatedSiteDocument;
              }
            } else if (document?.apiAction === UserActionEnum.updated) {
              // Create the updated document object
              const updatedSiteDocument = { ...document };
              if (document?.file) {
                const objRes = await updateObject(
                  document?.objectId,
                  document?.file,
                );
                if (objRes) {
                  // Delete the file from the document object
                  delete updatedSiteDocument.file;
                }
              }
              if (document?.srAction === SRApprovalStatusEnum.Public) {
                // Make file public
                await setFilePublic(document?.objectId);
              }

              // Return the updated document
              delete updatedSiteDocument?.whenCreated;
              delete updatedSiteDocument?.whenUpdated;
              return updatedSiteDocument;
            } else if (document?.apiAction === UserActionEnum.deleted) {
              const response = await deleteObject(document?.objectId);
              if (response?.DeleteMarker) {
                const updatedSiteDocument = { ...document };
                delete updatedSiteDocument?.whenCreated;
                delete updatedSiteDocument?.whenUpdated;
                return updatedSiteDocument;
              }
            }
            return document;
          },
        );

        // Wait for all the promises to resolve
        const updatedDocuments = await Promise.all(updatedDocumentsPromises);
        if (errorList.length === 0) {
          // Dispatch the updated documents for saving
          dispatch(setupDocumentsDataForSaving(updatedDocuments));
        }
      }
    } catch (error) {
      console.error(`Error: Saving Document: ${error}`);
      errorList.push('Error in saving or updating document(s)');
      throw error;
    }
  };

  const saveSiteDetailsHandler = async () => {
    try {
      // Wait for saveSiteData to complete
      if (siteDocuments?.length > 0) {
        await saveSiteDocumentData();
      }
      if (errorList.length === 0) {
        await dispatch(saveSiteDetails()).unwrap();
      }
    } catch (error) {
      console.error('Error while saving site details:', error);
      throw error;
    }
  };

  return (
    <>
      {isVisible && (
        <div className="d-flex justify-content-between align-items-center custom-sticky-header w-100">
          <div className="d-flex gap-2 flex-wrap align-items-center">
            <Button variant="secondary" onClick={onClickBackButton}>
              <AngleLeft />
              {`Back to ${fromScreenRef.current}`}
            </Button>
            <div className="d-flex flex-wrap align-items-center gap-2 pe-3 custom-sticky-header-lbl">
              {!!id?.trim() ? (
                <>
                  <span>Site ID:</span>
                  <span className="custom-sticky-header-txt">{id}</span>
                  <span className="d-flex align-items-center justify-content-center px-2 custom-dot">
                    .
                  </span>
                  {details?.addrLine_1 && (
                    <div className="custom-sticky-header-lbl">
                      <span>{details.addrLine_1}</span>
                    </div>
                  )}
                </>
              ) : (
                <span>Create New Site</span>
              )}
            </div>
          </div>
          <div className="d-flex gap-2 justify-align-center pe-2 position-relative">
            {/* For Action Dropdown*/}
            {!edit &&
              viewMode === SiteDetailsMode.ViewOnlyMode &&
              userType === UserType.Internal && (
                <Actions
                  label="Actions"
                  items={getActionItemsToRender()}
                  onItemClick={handleItemClick}
                />
              )}
            {/* For Edit / SR Dropdown*/}
            <div className="gap-3 align-items-center d-none d-md-flex d-lg-flex d-xl-flex">
              {edit && userType === UserType.Internal && (
                <>
                  <CustomLabel
                    labelType="c-b"
                    label={`${!id?.trim() ? 'Create Site' : viewMode === SiteDetailsMode.SRMode ? 'SR Mode' : 'Edit Mode'} `}
                  />
                  <SaveButton
                    variant="secondary"
                    clickHandler={() => handleItemClick(SiteActionBtn.SAVE)}
                    isDisabled={savedChanges?.length > 0 ? false : true}
                  />
                  <CancelButton
                    clickHandler={() => handleItemClick(SiteActionBtn.CANCEL)}
                  />
                </>
              )}
            </div>
            {edit && userType === UserType.Internal && (
              <div className="d-flex d-md-none d-lg-none d-xl-none">
                <Actions
                  label="Actions"
                  items={
                    !id?.trim()
                      ? [
                          { label: 'Create Site', value: SiteActionBtn.SAVE },
                          { label: 'Cancel', value: SiteActionBtn.CANCEL },
                        ]
                      : [
                          { label: 'Save', value: SiteActionBtn.SAVE },
                          { label: 'Cancel', value: SiteActionBtn.CANCEL },
                        ]
                  }
                  onItemClick={handleItemClick}
                />
              </div>
            )}
            {/* For Cart /Folio Controls*/}
            {!edit &&
              viewMode === SiteDetailsMode.ViewOnlyMode &&
              userType === UserType.External && (
                <>
                  {id && (
                    <AddToFolio selectedSiteIds={[id]} label="Add to Folio" />
                  )}
                  <Button onClick={handleAddToCart}>
                    <ShoppingCartIcon />
                    Add to Cart
                  </Button>
                  {isSiteReady && id && <DownloadSitePdfButton />}
                </>
              )}
          </div>
        </div>
      )}
      <PageContainer role="details">
        {confirmSiteReview != null &&
          (confirmSiteReview === false || confirmSiteReview === true) && (
            <ModalDialog
              label={
                confirmSiteReview
                  ? 'Are you sure you want to make these changes public?'
                  : 'Are you sure you want to make these changes private?'
              }
              closeHandler={(response) => {
                if (response) {
                  if (confirmSiteReview) {
                    if (srUpdates.length > 0) {
                      dispatch(
                        bulkAproveRejectChanges({
                          sites: srUpdates,
                          isApproved: true,
                          fromSiteDetails: false,
                        }),
                      );
                    }
                  }

                  if (!confirmSiteReview) {
                    if (srUpdates.length > 0) {
                      dispatch(
                        bulkAproveRejectChanges({
                          sites: srUpdates,
                          isApproved: false,
                          fromSiteDetails: false,
                        }),
                      );
                    }
                  }
                }
                SetConfirmSiteReview(null);
              }}
            >
              {confirmSiteReview && (
                <p>
                  Saving these changes will allow others to see them on the Site
                  Registry.
                </p>
              )}
              {!confirmSiteReview && (
                <p>
                  Saving these changes will hide your changes from others. They
                  will not see them on the Site Registry.
                </p>
              )}
            </ModalDialog>
          )}

        {(save || hasError) && (
          <ModalDialog
            errorOption={hasError}
            customHeaderCss={hasError ? 'custom-modal-error-header-text' : ''}
            headerLabel={hasError ? 'Please fix the errors' : ''}
            label="Are you sure you want to save changes ?"
            saveBtnLabel="Yes, Save Changes"
            closeHandler={async (response) => {
              setSave(false);
              if (response && errorList?.length === 0) {
                // Proceed with saving if there are no errors
                await saveSiteDetailsHandler();
              } else {
                // If there are errors, you can handle accordingly (perhaps reset or keep showing the errors)
                setHasError(false);
              }
            }}
          >
            {/* Show error message if errors exist */}
            {hasError && errorList && errorList?.length > 0 ? (
              <React.Fragment>
                <div>
                  <span className="custom-modal-data-text text-danger">
                    The following fields have errors:
                  </span>
                </div>
                <div
                  style={{
                    maxHeight: '200px', // Adjust based on your modal size
                    overflowY: 'auto',
                  }}
                >
                  <ul className="custom-modal-data-text text-danger">
                    {errorList.map((item: any, index) => (
                      <li key={index}>
                        {/* Assuming item has changeType and label */}
                        {IChangeType[item?.changeType]} {item.errorMessage}
                      </li>
                    ))}
                  </ul>
                </div>
              </React.Fragment>
            ) : (
              // Show success message or saved changes if there are no errors
              <React.Fragment>
                <div>
                  <span className="custom-modal-data-text">
                    {savedChanges.length > 0 ? '' : 'No changes to save'}
                  </span>
                </div>
                {savedChanges.length > 0 && (
                  <div>
                    <ul className="custom-modal-data-text change-group-list">
                      {Object.entries(
                        groupChangesByContextAndType(savedChanges),
                      ).map(([key, items]) => {
                        const isExpanded = expandedSections.has(key);
                        const firstItem = items[0];
                        const changeTypeName =
                          IChangeType[firstItem.changeType];
                        const context = firstItem.context || '';
                        const isModified =
                          firstItem.changeType === IChangeType.Modified;
                        return (
                          <li key={key} className="change-group-item">
                            <div
                              onClick={
                                isModified
                                  ? () => toggleSection(key)
                                  : undefined
                              }
                              className={`change-group-header${isModified ? ' change-group-header--expandable' : ''}`}
                            >
                              {isModified && (
                                <span>{isExpanded ? '▼' : '▶'}</span>
                              )}
                              <span>
                                {changeTypeName} {context}
                              </span>
                            </div>
                            {isModified && isExpanded && (
                              <ul className="change-group-details">
                                {items.map((item: any, idx: number) => (
                                  <li key={`${key}-${idx}`}>{item.label}</li>
                                ))}
                              </ul>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </React.Fragment>
            )}
          </ModalDialog>
        )}

        {!isVisible && (
          <div className="d-flex justify-content-between">
            <Button variant="secondary" onClick={onClickBackButton}>
              <AngleLeft /> {`Back to ${fromScreenRef.current}`}
            </Button>

            <div className="d-flex gap-2 justify-align-center pe-2 pos-relative">
              {/* For Action Dropdown*/}
              {!edit &&
                viewMode === SiteDetailsMode.ViewOnlyMode &&
                userType === UserType.Internal && (
                  <Actions
                    label="Actions"
                    items={getActionItemsToRender()}
                    onItemClick={handleItemClick}
                  />
                )}

              {/* For Edit / SR Dropdown*/}
              <div className="gap-3 align-items-center d-none d-md-flex d-lg-flex d-xl-flex">
                {edit && userType === UserType.Internal && (
                  <>
                    <CustomLabel
                      labelType="c-b"
                      label={`${!id?.trim() ? 'Create Site' : viewMode === SiteDetailsMode.SRMode ? 'SR Mode' : 'Edit Mode'} `}
                    />
                    <SaveButton
                      variant="secondary"
                      clickHandler={() => handleItemClick(SiteActionBtn.SAVE)}
                      isDisabled={savedChanges?.length > 0 ? false : true}
                    />
                    <CancelButton
                      clickHandler={() => handleItemClick(SiteActionBtn.CANCEL)}
                    />
                  </>
                )}
              </div>
              {edit && userType === UserType.Internal && (
                <div className="d-flex d-md-none d-lg-none d-xl-none">
                  <Actions
                    label="Actions"
                    items={
                      !id?.trim()
                        ? [
                            { label: 'Create Site', value: 'create' },
                            { label: 'Cancel', value: 'cancel' },
                          ]
                        : [
                            { label: 'Save', value: 'save' },
                            { label: 'Cancel', value: 'cancel' },
                          ]
                    }
                    onItemClick={handleItemClick}
                  />
                </div>
              )}

              {/* For Cart /Folio Controls*/}
              {!edit &&
                viewMode === SiteDetailsMode.ViewOnlyMode &&
                userType === UserType.External && (
                  <>
                    {id && (
                      <AddToFolio selectedSiteIds={[id]} label="Add to Folio" />
                    )}
                    <Button onClick={handleAddToCart}>
                      <ShoppingCartIcon />
                      Add to Cart
                    </Button>
                    {isSiteReady && id && <DownloadSitePdfButton />}
                  </>
                )}
            </div>
          </div>
        )}

        <div className="section-details-header row">
          {UserType.External === userType && (
            <div>
              <BannerDetails
                bannerType={bannerType}
                snapshotDate={
                  snapshot.status === RequestStatus.success &&
                  snapshot.snapshot.data !== null
                    ? `Snapshot Taken: ${formatDateTime(new Date(snapshotTakenDate))}`
                    : ''
                }
              />
            </div>
          )}

          {!isVisible && (
            <>
              {viewMode === SiteDetailsMode.SRMode && (
                <div className="sr-mode-content mb-5">
                  <div className="sr-mode-info-banner">
                    <div className="sr-mode-info-content-layout">
                      <div>
                        <CircleExclamationIconFa className="sr-mode-info-icon-color" />
                      </div>
                      <div className="sr-mode-text-content">
                        <span className="sr-mode-text sr-mode-text-bold">
                          You are in SR Mode.
                        </span>
                        <span className="sr-mode-text sr-mode-text-light">
                          Select items to show in Site Registry.
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="p-2">
                    <div className="form-check form-switch">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        role="switch"
                        id="flexSwitchCheckChecked"
                        checked={
                          siteDetailsForSRMode?.srAction ===
                          SRApprovalStatusEnum.Public
                        }
                        onChange={(event) => handleSiteSRVisiblity(event)}
                      />
                      <label className="form-check-label">
                        {siteDetailsForSRMode?.srAction ===
                        SRApprovalStatusEnum.Public
                          ? 'Publish page to Site Registry'
                          : 'Hide page from Site Registry'}
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {!!id?.trim() ? (
                <>
                  <div>
                    <CustomLabel label="Site ID: " labelType="b-h5" />
                    <CustomLabel label={id} labelType="r-h5" />
                  </div>
                  <div>
                    <CustomLabel
                      label={details && details.addrLine_1}
                      labelType="b-h1"
                    />
                  </div>
                </>
              ) : (
                <CustomLabel label="Create New Site" labelType="b-h5" />
              )}
            </>
          )}
        </div>
        <NavigationPills
          components={navComponents}
          isDisable={
            getUser() === null ||
            (UserType.External === userType &&
              snapshot?.snapshot?.data === null) ||
            (UserType.Internal === userType &&
              viewMode === SiteDetailsMode.EditMode &&
              !id?.trim() &&
              !(savedChanges?.length > 0))
          }
        />
        <Outlet />

        {/* Delete Site Modal */}
        {id && (
          <DeleteSiteModal
            isOpen={showDeleteModal}
            siteId={id}
            onClose={() => setShowDeleteModal(false)}
            onConfirm={handleDeleteSite}
          />
        )}
      </PageContainer>
    </>
  );
};

export default SiteDetails;

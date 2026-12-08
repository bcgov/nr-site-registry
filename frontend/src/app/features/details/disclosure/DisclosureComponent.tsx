import React from 'react';
import { SiteDetailsMode } from '../dto/SiteDetailsMode';
import Widget from '../../../components/widget/Widget';
import { UserType } from '../../../helpers/requests/userType';
import Form from '../../../components/form/Form';
import { IFormField } from '../../../components/input-controls/IFormField';
import { RequestStatus } from '../../../helpers/requests/status';
import { Minus, Plus } from '../../../components/common/icon';
import { DropdownItem } from '../../../components/action/IActions';
import { ApproveRejectButtons } from '../../../components/approve/ApproveReject';
import { Button } from '../../../components/button/Button';
import { v4 } from 'uuid';
import { SRApprovalStatusEnum } from '../../../common/srApprovalStatusEnum';
import PanelWithUpDown from '../../../components/simple/PanelWithUpDown';
import DisclosureReadOnly from './DisclosureReadOnly';
import { displayText } from './disclosureDisplay';
import { formatDate } from '../../../helpers/utility';

interface IDisclosureComponent {
  viewMode: SiteDetailsMode;
  userType: UserType;
  handleWidgetCheckBox: (event: any) => void;
  formData: {
    [key: string]: any;
  };
  disclosureStatementConfig: IFormField[][];
  handleInputChange: (id: any, name: any, value: any) => void;
  handleTableChange: (id: any, event: any) => void;
  disclosureScheduleInternalConfig: any;
  disclosureScheduleExternalConfig: any;
  loading: RequestStatus;
  handleAddDisclosureSchedule: (event: any) => void;
  isAnyDisclosureScheduleSelected: (event: any) => boolean;
  handleRemoveDisclosureSchedule: (event: any) => void;
  srVisibilityConfig: DropdownItem[];
  handleItemClick: (event: any) => void;
  disclosureCommentsConfig: IFormField[][];
  approveRejectHandler?: (value: boolean) => void;
  showApproveRejectSection?: boolean;
}

const DisclosureComponent: React.FC<IDisclosureComponent> = ({
  viewMode,
  userType,
  handleWidgetCheckBox,
  formData,
  disclosureStatementConfig,
  handleInputChange,
  handleTableChange,
  disclosureScheduleInternalConfig,
  disclosureScheduleExternalConfig,
  loading,
  handleAddDisclosureSchedule,
  isAnyDisclosureScheduleSelected,
  handleRemoveDisclosureSchedule,
  srVisibilityConfig,
  handleItemClick,
  disclosureCommentsConfig,
  approveRejectHandler,
  showApproveRejectSection,
}) => {
  showApproveRejectSection = showApproveRejectSection ?? false;

  approveRejectHandler = approveRejectHandler ?? (() => {});
  const isEditMode = viewMode === SiteDetailsMode.EditMode;
  const commentRows = isEditMode
    ? disclosureCommentsConfig
    : disclosureCommentsConfig
        .map((row) =>
          row.filter(
            (field) =>
              displayText(formData?.[field.graphQLPropertyName ?? '']) !== null,
          ),
        )
        .filter((row) => row.length > 0);
  const questionGroups = formData?.questionGroups ?? [];
  const visibleQuestionGroups = questionGroups
    .map((group: any) => ({
      ...group,
      questions: (group.questions ?? []).filter(
        (question: any) => question.response === 'Yes',
      ),
    }))
    .filter((group: any) => group.questions.length > 0);
  const showQuestionSection = isEditMode
    ? questionGroups.length > 0
    : visibleQuestionGroups.length > 0;
  const showComments =
    isEditMode ||
    commentRows.length > 0 ||
    displayText(formData?.comments) !== null;
  return (
    <PanelWithUpDown
      firstChild={
        <div className="w-100">
          <div className="custom-disclosure-widget-lbl w-100">
            Site Disclosure Statement
          </div>
          <div className="custom-disclosure-boarder w-100 pt-3">
            {userType === UserType.Internal && (
              <p className="sr-time-stamp">
                {`Sent to SR on ${formatDate(formData?.whenUpdated ?? formData?.whenCreated ?? new Date())}`}
              </p>
            )}
          </div>
        </div>
      }
      secondChild={
        <div
          className="row"
          id="disclosure-component"
          data-testid="disclosure-component"
        >
          <div
            className={`mb-3 ${viewMode === SiteDetailsMode.SRMode ? 'px-5' : 'px-3'}`}
          >
            <Widget
              title={'Site Disclosure Statement'}
              hideTable={true}
              hideTitle={false}
              editMode={
                viewMode === SiteDetailsMode.EditMode &&
                userType === UserType.Internal
              }
              srMode={
                viewMode === SiteDetailsMode.SRMode &&
                userType === UserType.Internal
              }
              widgetIschecked={
                formData?.srAction === 'true' ||
                formData?.srAction === SRApprovalStatusEnum.Public
              }
              handleCheckBoxChange={(event) => {
                handleInputChange(
                  formData?.id,
                  'srCheckbox',
                  event === true ? 'checked' : 'unchecked',
                );
              }}
              customLabelCss="custom-disclosure-widget-lbl"
              aria-label="Disclosure Widget"
            >
              <div className={`mt-3`} key={v4()}>
                {formData && isEditMode && (
                  <Form
                    formRows={disclosureStatementConfig}
                    formData={formData}
                    editMode={true}
                    srMode={false}
                    handleInputChange={(graphQLPropertyName, value) =>
                      handleInputChange(formData.id, graphQLPropertyName, value)
                    }
                    aria-label="Site Disclosure Statement"
                  />
                )}
                {formData && !isEditMode && (
                  <DisclosureReadOnly
                    formData={formData}
                    showEditableDates
                    showReadOnlyDates
                  />
                )}
              </div>
            </Widget>
          </div>
          {/*  Not working yet as the actual source of table data is unknown.*/}
          <div className={`mb-3 px-3}`}>
            <div
              className={`mt-3 ${viewMode === SiteDetailsMode.SRMode ? 'px-4' : 'p-0'}`}
            >
              {formData && (
                <Widget
                  currentPage={1}
                  changeHandler={(event) =>
                    handleTableChange(formData.id, event)
                  }
                  handleCheckBoxChange={(event) => handleWidgetCheckBox(event)}
                  title={
                    'III Commercial and Industrial Purposes or Activities on Site'
                  }
                  tableColumns={
                    userType === UserType.Internal
                      ? disclosureScheduleInternalConfig
                      : disclosureScheduleExternalConfig
                  }
                  tableData={formData?.siteProfileSchedule2Refs ?? []}
                  tableIsLoading={loading}
                  allowRowsSelect={viewMode === SiteDetailsMode.EditMode}
                  aria-label="Site Disclosure Schedule"
                  hideTable={false}
                  hideTitle={false}
                  editMode={
                    viewMode === SiteDetailsMode.EditMode &&
                    userType === UserType.Internal
                  }
                  hideWidgetCheckbox={true}
                  srMode={viewMode === SiteDetailsMode.SRMode}
                  primaryKeycolumnName="id"
                >
                  {viewMode === SiteDetailsMode.EditMode &&
                    userType === UserType.Internal && (
                      <div className="d-flex gap-2" key={formData.id}>
                        <Button
                          variant="secondary"
                          onClick={() =>
                            handleAddDisclosureSchedule(formData.id)
                          }
                        >
                          <Plus />
                          Add
                        </Button>
                        <Button
                          variant="secondary"
                          onClick={() =>
                            handleRemoveDisclosureSchedule(formData)
                          }
                          disabled={
                            !isAnyDisclosureScheduleSelected(formData.id)
                          }
                        >
                          <Minus />
                          Remove
                        </Button>
                      </div>
                    )}
                </Widget>
              )}
            </div>
          </div>
          {showQuestionSection && (
            <div className={`mb-3 px-3}`}>
              <div
                className={`mt-3 ${viewMode === SiteDetailsMode.SRMode ? 'px-4' : 'p-0'}`}
              >
                <Widget
                  title={'Site Disclosure Questions'}
                  hideTable={true}
                  hideTitle={false}
                  handleCheckBoxChange={(event) => handleWidgetCheckBox(event)}
                  aria-label="Disclosure Widget"
                >
                  <div className="mt-3">
                    {(isEditMode ? questionGroups : visibleQuestionGroups).map(
                      (group: any, groupIndex: number) => (
                        <div
                          key={
                            group.categoryId ??
                            `${group.category}-${groupIndex}`
                          }
                          className="pb-2"
                        >
                          <div className="custom-disclosure-lbl-text pb-2">
                            {group.category}
                          </div>
                          {group.questions?.map((qa: any, index: number) => (
                            <div
                              className="disclosure-question-row"
                              key={qa.questionId ?? `${qa.question}-${index}`}
                            >
                              <div className="disclosure-question-text custom-disclosure-input-text">
                                {qa.question}
                              </div>
                              {isEditMode ? (
                                <label className="disclosure-question-answer custom-disclosure-input-text">
                                  <input
                                    type="checkbox"
                                    checked={qa.response === 'Yes'}
                                    aria-label={`Yes for ${qa.question}`}
                                    onChange={(event) =>
                                      handleInputChange(
                                        formData.id,
                                        'questionGroups',
                                        questionGroups.map(
                                          (item: any, itemIndex: number) =>
                                            itemIndex === groupIndex
                                              ? {
                                                  ...item,
                                                  questions:
                                                    item.questions?.map(
                                                      (
                                                        question: any,
                                                        questionIndex: number,
                                                      ) =>
                                                        questionIndex === index
                                                          ? {
                                                              ...question,
                                                              response: event
                                                                .target.checked
                                                                ? 'Yes'
                                                                : '',
                                                            }
                                                          : question,
                                                    ),
                                                }
                                              : item,
                                        ),
                                      )
                                    }
                                  />{' '}
                                  Yes
                                </label>
                              ) : (
                                <div className="disclosure-question-answer custom-disclosure-input-text">
                                  {qa.response}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      ),
                    )}
                  </div>
                </Widget>
              </div>
            </div>
          )}
          <div className={`mb-3 px-3}`}>
            <div
              className={`mt-3 ${viewMode === SiteDetailsMode.SRMode ? 'px-4' : 'p-0'}`}
            >
              {formData && showComments && (
                <Widget
                  title={'IV Additional Comments and Explanations'}
                  hideTable={true}
                  hideTitle={false}
                  editMode={
                    viewMode === SiteDetailsMode.EditMode &&
                    userType === UserType.Internal
                  }
                  srMode={false}
                  handleCheckBoxChange={(event) => handleWidgetCheckBox(event)}
                  aria-label="Disclosure Widget"
                >
                  <div className="mt-3">
                    {commentRows.length > 0 && (
                      <Form
                        formRows={commentRows}
                        formData={formData}
                        editMode={isEditMode}
                        srMode={viewMode === SiteDetailsMode.SRMode}
                        handleInputChange={(graphQLPropertyName, value) =>
                          handleInputChange(
                            formData.id,
                            graphQLPropertyName,
                            value,
                          )
                        }
                        aria-label="Site Disclosure Statement"
                      />
                    )}
                  </div>
                </Widget>
              )}
            </div>
          </div>
          {userType === UserType.Internal && (
            <p className="sr-time-stamp">
              {`Sent to SR on ${formatDate(formData?.whenUpdated ?? formData?.whenCreated ?? new Date())}`}
            </p>
          )}
          {showApproveRejectSection && (
            <ApproveRejectButtons approveRejectHandler={approveRejectHandler} />
          )}
        </div>
      }
    />
  );
};

export default DisclosureComponent;

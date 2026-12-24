import {
  ParcelDescriptionDto,
  ParcelDescriptionType,
} from './parcelDescription.dto';
import { SRApprovalStatusEnum } from '../common/srApprovalStatusEnum';

describe('ParcelDescriptionDto', () => {
  const buildDto = (srAction: string | null) =>
    new ParcelDescriptionDto(
      '1',
      ParcelDescriptionType.ParcelID,
      '016153952',
      new Date('2026-03-20'),
      'LOT 2 SECTION 1 TOWNSHIP 20 RANGE 18',
      '',
      srAction,
    );

  it('sets srValue true only when srAction is public', () => {
    expect(buildDto(SRApprovalStatusEnum.PUBLIC).srValue).toBe(true);
  });

  it.each([
    SRApprovalStatusEnum.PRIVATE,
    SRApprovalStatusEnum.PENDING,
    SRApprovalStatusEnum.DEFAULT,
    '',
    null,
  ])('sets srValue false when srAction is %s', (srAction) => {
    expect(buildDto(srAction).srValue).toBe(false);
  });
});

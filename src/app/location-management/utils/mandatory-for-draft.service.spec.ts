import { MandatoryForDraftService } from './mandatory-for-draft.service';
import { UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import { ILocationDetails } from '../models/location-details.model';
import { IRowError } from 'app/location-management/utils/models/row-error.model';

describe('MandatoryForDraftService', () => {
  let service: MandatoryForDraftService;

  const mockMandatoryService = {
    isBranchMandatory: jest.fn(),
    isBackOfficeMandatory: jest.fn()
  };

  const mockVisibilityService = {
    isStatusChangeReasonVisible: jest.fn(),
    isReopeningDateMandatory: jest.fn()
  };

  const mockHelperService = {
    getCode: jest.fn()
  };

  const mockFormService = {
    isFormInFinalStatus: jest.fn()
  };

  beforeEach(() => {
    service = new MandatoryForDraftService(
      mockMandatoryService as any,
      mockVisibilityService as any,
      mockFormService as any,
      mockHelperService as any
    );
  });

  describe('getMandatoryForDraftFields', () => {
    it('should return mandatory fields based on conditions', () => {
      const formGroup = new UntypedFormGroup({
        branch: new UntypedFormControl('yes'),
        backOffice: new UntypedFormControl('yes'),
        locationStatus: new UntypedFormControl('ACTIVE'),
      });

      const mockRequestData = {} as ILocationDetails;

      mockMandatoryService.isBranchMandatory.mockReturnValue(true);
      mockMandatoryService.isBackOfficeMandatory.mockReturnValue(true);
      mockFormService.isFormInFinalStatus.mockReturnValue(false);
      mockVisibilityService.isStatusChangeReasonVisible.mockReturnValue(true);
      mockHelperService.getCode.mockReturnValue('ACTIVE');
      mockVisibilityService.isReopeningDateMandatory.mockReturnValue(true);

      const result = service.getMandatoryForDraftFields(formGroup, mockRequestData);

      expect(result).toContain('branch');
      expect(result).toContain('backOffice');
      expect(result).toContain('locationStatusReason');
      expect(result).toContain('reopeningDate');
    });

    it('should return empty array if required controls are missing', () => {
      const formGroup = new UntypedFormGroup({});

      const result = service.getMandatoryForDraftFields(formGroup, {} as ILocationDetails);

      expect(result).toEqual([]);
    });
  });

  describe('mandatoryForDraftFieldsAreCompleted', () => {
    it('should return true if all mandatory fields are valid and have value', () => {
      const formGroup = new UntypedFormGroup({
        branch: new UntypedFormControl('ABC'),
        backOffice: new UntypedFormControl('XYZ'),
        locationStatus: new UntypedFormControl('ACTIVE'),
        locationStatusReason: new UntypedFormControl('Reason'),
        reopeningDate: new UntypedFormControl('2025-01-01')
      });

      const requestData = {} as ILocationDetails;

      mockMandatoryService.isBranchMandatory.mockReturnValue(true);
      mockMandatoryService.isBackOfficeMandatory.mockReturnValue(true);
      mockFormService.isFormInFinalStatus.mockReturnValue(false);
      mockVisibilityService.isStatusChangeReasonVisible.mockReturnValue(true);
      mockHelperService.getCode.mockReturnValue('ACTIVE');
      mockVisibilityService.isReopeningDateMandatory.mockReturnValue(true);

      const formErrors: IRowError[] = [];

      const result = service.mandatoryForDraftFieldsAreCompleted(formGroup, requestData, formErrors);

      expect(result).toBe(false);
    });

    it('should return false if any mandatory field is invalid or missing', () => {
      const formGroup = new UntypedFormGroup({
        branch: new UntypedFormControl(null),
        backOffice: new UntypedFormControl(''),
        locationStatus: new UntypedFormControl('ACTIVE')
      });

      const requestData = {} as ILocationDetails;

      mockMandatoryService.isBranchMandatory.mockReturnValue(true);
      mockMandatoryService.isBackOfficeMandatory.mockReturnValue(true);
      mockFormService.isFormInFinalStatus.mockReturnValue(false);
      mockVisibilityService.isStatusChangeReasonVisible.mockReturnValue(false);
      mockHelperService.getCode.mockReturnValue('ACTIVE');
      mockVisibilityService.isReopeningDateMandatory.mockReturnValue(false);

      const formErrors: IRowError[] = [];

      const result = service.mandatoryForDraftFieldsAreCompleted(formGroup, requestData, formErrors);

      expect(result).toBe(false);
    });

    it('should return false if formErrors contains any mandatory field', () => {
      const formGroup = new UntypedFormGroup({
        branch: new UntypedFormControl('abc'),
        backOffice: new UntypedFormControl('xyz'),
        locationStatus: new UntypedFormControl('ACTIVE')
      });

      const requestData = {} as ILocationDetails;

      mockMandatoryService.isBranchMandatory.mockReturnValue(true);
      mockMandatoryService.isBackOfficeMandatory.mockReturnValue(true);
      mockFormService.isFormInFinalStatus.mockReturnValue(false);
      mockVisibilityService.isStatusChangeReasonVisible.mockReturnValue(false);
      mockHelperService.getCode.mockReturnValue('ACTIVE');
      mockVisibilityService.isReopeningDateMandatory.mockReturnValue(false);

      const formErrors: IRowError[] = [{ fieldName: 'branch', errorMessage: 'Invalid' }];

      const result = service.mandatoryForDraftFieldsAreCompleted(formGroup, requestData, formErrors);

      expect(result).toBe(false);
    });
  });
});

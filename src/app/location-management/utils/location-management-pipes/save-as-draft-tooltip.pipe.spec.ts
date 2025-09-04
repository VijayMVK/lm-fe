import { TestBed } from '@angular/core/testing';
import { SaveAsDraftTooltipPipe } from './save-as-draft-tooltip.pipe';
import { MandatoryForDraftService } from '../mandatory-for-draft.service';
import { UntypedFormGroup, FormBuilder } from '@angular/forms';
import { ILocationDetails } from 'app/location-management/models/location-details.model';
import { LocationAddEditFormField } from 'app/location-management/utils/models/form-field.model';
import { IRowError } from 'app/location-management/utils/models/row-error.model';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ApplicationInsightsService } from '../../utils/services/application-insights.service';

describe('SaveAsDraftTooltipPipe', () => {
  let mandatoryForDraftService: MandatoryForDraftService;
  let formBuilder: FormBuilder;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [MandatoryForDraftService, FormBuilder, ApplicationInsightsService],
      imports: [HttpClientTestingModule]
    });

    mandatoryForDraftService = TestBed.inject(MandatoryForDraftService);
    formBuilder = TestBed.inject(FormBuilder);
  });

  it('create an instance', () => {
    const pipe = new SaveAsDraftTooltipPipe(mandatoryForDraftService);
    expect(pipe).toBeTruthy();
  });

  it('should return tooltip when mandatory fields are not completed', () => {
    const addEditForm: UntypedFormGroup = formBuilder.group({});
    const requestData: ILocationDetails = {};
    const formErrors: IRowError[] = [];
    const fields: LocationAddEditFormField[] = [
      { field: 'name', label: 'Name' },
      { field: 'address', label: 'Address' }
    ];

    jest.spyOn(mandatoryForDraftService, 'mandatoryForDraftFieldsAreCompleted').mockReturnValue(false);
    jest.spyOn(mandatoryForDraftService, 'getMandatoryForDraftFields').mockReturnValue(['name', 'address']);

    const pipe = new SaveAsDraftTooltipPipe(mandatoryForDraftService);
    const result = pipe.transform(addEditForm, requestData, formErrors, fields);
    expect(result).toBe('For this action at least Name, Address must be filled.');
  });

  it('should return null when mandatory fields are completed', () => {
    const addEditForm: UntypedFormGroup = formBuilder.group({});
    const requestData: ILocationDetails = {};
    const formErrors: IRowError[] = [];
    const fields: LocationAddEditFormField[] = [];

    jest.spyOn(mandatoryForDraftService, 'mandatoryForDraftFieldsAreCompleted').mockReturnValue(true);

    const pipe = new SaveAsDraftTooltipPipe(mandatoryForDraftService);
    const result = pipe.transform(addEditForm, requestData, formErrors, fields);
    expect(result).toBeNull();
  });
});

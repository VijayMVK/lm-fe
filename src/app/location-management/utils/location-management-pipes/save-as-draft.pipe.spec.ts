import { UntypedFormGroup, FormControl } from '@angular/forms';
import { ILocationDetails } from 'app/location-management/models/location-details.model';
import { IRowError } from 'app/location-management/utils/models/row-error.model';
import { MandatoryForDraftService } from '../mandatory-for-draft.service';
import { SaveAsDraftPipe } from './save-as-draft.pipe';
import { TestBed } from '@angular/core/testing';
import { ApplicationInsightsService } from '../../utils/services/application-insights.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('SaveAsDraftPipe', () => {
  let pipe: SaveAsDraftPipe;
  let mandatoryForDraftService: MandatoryForDraftService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [MandatoryForDraftService, ApplicationInsightsService],
      imports: [HttpClientTestingModule]
    });

    mandatoryForDraftService = TestBed.inject(MandatoryForDraftService);
    pipe = new SaveAsDraftPipe(mandatoryForDraftService);
  });
  it('create an instance', () => {
    expect(pipe).toBeTruthy();
  });
  
  it('should return true if mandatory fields are not completed', () => {
    const form = new UntypedFormGroup({
      name: new FormControl('')
    });
    const requestData: ILocationDetails = { /* mock data */ };
    const formErrors: IRowError[] = [];
    jest.spyOn(mandatoryForDraftService, 'mandatoryForDraftFieldsAreCompleted').mockReturnValue(false);

    const result = pipe.transform(form, requestData, formErrors);
    expect(result).toBe(true);
  });
});

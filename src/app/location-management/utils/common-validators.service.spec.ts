import { TestBed } from '@angular/core/testing';

import { CommonValidatorsService } from './common-validators.service';

describe('CommonValidatorsService', () => {
  let service: CommonValidatorsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CommonValidatorsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});

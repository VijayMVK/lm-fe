import { TestBed } from '@angular/core/testing';

import { LocationLoyaltyPanelService } from './location-loyalty-panel.service';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { environment } from '../../../../environments/environment';
import { ILoyalty, ILoyaltyRightPanelResponse } from '../../models/loyalty-right-panel-response.model';
import { ILookup } from 'app/location-management/utils/models/lookup.model';

describe('LocationLoyaltyPanelService', () => {
  let service: LocationLoyaltyPanelService;
  let httpMock: HttpTestingController;
  const resourceUrl = environment.serverApiUrl + 'api/sm/loyalty';


  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule]
    });
    service = TestBed.inject(LocationLoyaltyPanelService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should fetch right panel data', () => {
    const RIGHT_PANEL_RESPONSE: ILoyaltyRightPanelResponse = {
      location: {locationId: 1},
      loyalty: {id:2, locationId: 1}
    };

    service.getRightPanelInfo(1).subscribe(resp => {
      expect(resp).toStrictEqual(RIGHT_PANEL_RESPONSE);
    });

    const req = httpMock.expectOne(`${resourceUrl}/1`);
    expect(req.request.method).toBe('GET');
    req.flush(RIGHT_PANEL_RESPONSE);

  })

  it('should fetch dietary type data', () => {
    const enumEndpoint = environment.serverApiUrl + 'api/sm/enums/dietary-types';
    const dietaryTypes: ILookup[] = [
      { id: 1, code: "Vegetarian" },
      { id: 2, code: "Non-Vegetarian" },
      { id: 3, code: "Vegan" },
      { id: 4, code: "Dairy-Free" },
      { id: 5, code: "Gluten-Free" }
    ];
    service.getDietaryTypes().subscribe(resp => {
      expect(resp).toStrictEqual(dietaryTypes);
    });
    const req = httpMock.expectOne(`${enumEndpoint}`);
    expect(req.request.method).toBe('GET');
    req.flush(dietaryTypes);
  })

  it('should save right panel data', () => {
    const RIGHT_PANEL_RESPONSE: ILoyalty = { id: 2, locationId: 1 };
    service.saveLoyalty(RIGHT_PANEL_RESPONSE).subscribe(resp => {
      expect(resp).toStrictEqual(RIGHT_PANEL_RESPONSE);
    });
    const req = httpMock.expectOne(`${resourceUrl}`);
    expect(req.request.method).toBe('PUT');
    req.flush(RIGHT_PANEL_RESPONSE);
  })
});

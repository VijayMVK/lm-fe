import { TestBed } from '@angular/core/testing';

import { LoyaltyOverviewService } from './loyalty-overview.service';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { environment } from 'src/environments/environment';
import { MOCK_RESP_LOYALTY_GRID } from './loyalty-overview-table/loyalty-overview-table-mock-data-for-test';
import { IBrands } from '../../models/loyalty-grid-response.model';

describe('LoyaltyOverviewService', () => {
  let service: LoyaltyOverviewService;
  let httpMock: HttpTestingController;
  const resourceUrl = environment.serverApiUrl + 'api/sm/loyalty';


  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule]
    });
    service = TestBed.inject(LoyaltyOverviewService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should fetch data grid and dropdowns', () => {
    service.getLoyalties({}).subscribe((res) => {
      expect(res).toStrictEqual(MOCK_RESP_LOYALTY_GRID);
    });

    const req = httpMock.expectOne(`${resourceUrl}/filtered`);
    expect(req.request.method).toBe('GET');
    req.flush(MOCK_RESP_LOYALTY_GRID);
  });

  it('should fetch brands successfully', () => {
    const mockBrandsResponse: IBrands[] = [
      { id: 1, code: 'B1', name: 'Brand 1' },
      { id: 2, code: 'B2', name: 'Brand 2' }
    ];
    const locationId = 123;
    service.getBrands(locationId).subscribe(response => {
      expect(response).toEqual(mockBrandsResponse);
    });
    const req = httpMock.expectOne((req) =>
      req.method === 'GET' && req.url.includes(`api/locations/${locationId}/brands`)
    );
    req.flush(mockBrandsResponse);
  });
});

import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { BranchService } from './branch.service';
import { environment } from 'src/environments/environment';
import { IBranch } from 'app/location-management/models/branch.model';
import { IManagementCountry } from 'app/location-management/utils/models/country.model';

describe('BranchService', () => {
  let service: BranchService;
  let httpMock: HttpTestingController;
  const resourceUrl = environment.serverApiUrl + 'api/sm/configuration';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [BranchService],
    });
    service = TestBed.inject(BranchService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should get branches', () => {
    const mockBranches: IBranch[] = [{ id: 1, name: 'Branch1' }];
    service.getBranch({}).subscribe((resp) => {
      expect(resp.body).toEqual(mockBranches);
    });
    const req = httpMock.expectOne(`${resourceUrl}/branches`);
    expect(req.request.method).toBe('GET');
    req.flush(mockBranches);
  });

  it('should get new branch code', () => {
    const mockBranchCode = 'BR123';
    service.getBranchCode({}).subscribe((resp) => {
      expect(resp.body).toEqual(mockBranchCode);
    });
    const req = httpMock.expectOne(`${resourceUrl}/new-branch-code`);
    expect(req.request.method).toBe('GET');
    req.flush(mockBranchCode);
  });

  it('should save new branch', () => {
    const mockBranch: IBranch = { id: 1, name: 'Branch1' };
    service.saveNewBranch(mockBranch).subscribe((resp) => {
      expect(resp.body).toEqual(mockBranch);
    });
    const req = httpMock.expectOne(`${resourceUrl}/branch/save`);
    expect(req.request.method).toBe('POST');
    req.flush(mockBranch);
  });

  it('should update existing branch', () => {
    const mockBranch: IBranch = { id: 1, name: 'Branch1' };
    service.updateExistingBranch(mockBranch).subscribe((resp) => {
      expect(resp.body).toEqual(mockBranch);
    });
    const req = httpMock.expectOne(`${resourceUrl}/branch/update/1`);
    expect(req.request.method).toBe('PUT');
    req.flush(mockBranch);
  });

  it('should get countries', () => {
    const mockCountries: IManagementCountry[] = [{ id: 1, name: 'Country1' }];
    service.getCountries({}).subscribe((resp) => {
      expect(resp.body).toEqual(mockCountries);
    });
    const req = httpMock.expectOne(`${resourceUrl}/countries`);
    expect(req.request.method).toBe('GET');
    req.flush(mockCountries);
  });

  it('should export excel', () => {
    const mockExcelBlob = new Blob([''], { type: 'application/vnd.ms-excel' });
    service.exportExcel({}, []).subscribe((resp) => {
      expect(resp.body).toEqual(mockExcelBlob);
    });
    const req = httpMock.expectOne(`${resourceUrl}/branches/export`);
    expect(req.request.method).toBe('GET');
    req.flush(mockExcelBlob);
  });
});
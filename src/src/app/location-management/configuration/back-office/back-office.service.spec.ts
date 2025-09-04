import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { BackOfficeService } from './back-office.service';
import { IBranch } from 'app/location-management/models/branch.model';
import { ICompany } from 'app/location-management/utils/models/company.model';
import { IManagementCountry } from 'app/location-management/utils/models/country.model';
import { IManagementBackOffice } from '../../models/back-office.model';
import { environment } from 'src/environments/environment';

describe('BackOfficeService', () => {
    let service: BackOfficeService;
    let httpMock: HttpTestingController;
    const resourceUrl = environment.serverApiUrl + 'api/sm/configuration';

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [HttpClientTestingModule],
            providers: [BackOfficeService],
        });
        service = TestBed.inject(BackOfficeService);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpMock.verify();
    });

    it('should get back offices', () => {
        const mockBackOffices: IManagementBackOffice[] = [{ id: 1, name: 'BackOffice1' }];
        service.getBackOffice({}).subscribe((resp) => {
            expect(resp.body).toEqual(mockBackOffices);
        });
        const req = httpMock.expectOne(`${resourceUrl}/back-offices`);
        expect(req.request.method).toBe('GET');
        req.flush(mockBackOffices);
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

    it('should get companies by country', () => {
        const mockCompanies: ICompany[] = [{ id: 1, name: 'Company1' }];
        service.getCompaniesByCountry({}).subscribe((resp) => {
            expect(resp.body).toEqual(mockCompanies);
        });
        const req = httpMock.expectOne(`${resourceUrl}/companies`);
        expect(req.request.method).toBe('GET');
        req.flush(mockCompanies);
    });

    it('should get branches company', () => {
        const mockBranches: IBranch[] = [{ id: 1, name: 'Branch1' }];
        service.getBranchesCompany({}).subscribe((resp) => {
            expect(resp).toEqual(mockBranches);
        });
        const req = httpMock.expectOne(`${resourceUrl}/branch-location`);
        expect(req.request.method).toBe('GET');
        req.flush(mockBranches);
    });

    it('should get back office code', () => {
        const mockBackOfficeCode = 'BackOfficeCode1';
        service.getBackOfficeCode({}).subscribe((resp) => {
            expect(resp.body).toEqual(mockBackOfficeCode);
        });
        const req = httpMock.expectOne(`${resourceUrl}/back-offices/code`);
        expect(req.request.method).toBe('GET');
        req.flush(mockBackOfficeCode);
    });

    it('should get back office details', () => {
        const mockBackOffice: IManagementBackOffice = { id: 1, name: 'BackOffice1' };
        service.getBackOfficeDetails(1).subscribe((resp) => {
            expect(resp.body).toEqual(mockBackOffice);
        });
        const req = httpMock.expectOne(`${resourceUrl}/back-offices/1`);
        expect(req.request.method).toBe('GET');
        req.flush(mockBackOffice);
    });

    it('should save new back office', () => {
        const mockBackOffice: IManagementBackOffice = { id: 1, name: 'BackOffice1' };
        service.saveNewBackOffice(mockBackOffice).subscribe((resp) => {
            expect(resp).toEqual(mockBackOffice);
        });
        const req = httpMock.expectOne(`${resourceUrl}/back-offices`);
        expect(req.request.method).toBe('POST');
        req.flush(mockBackOffice);
    });

    it('should update back office', () => {
        const mockBackOffice: IManagementBackOffice = { id: 1, name: 'BackOffice1Updated' };
        service.saveExistingBackOffice(1, mockBackOffice).subscribe((resp) => {
            expect(resp.body).toEqual(mockBackOffice);
        });
        const req = httpMock.expectOne(`${resourceUrl}/back-offices/1`);
        expect(req.request.method).toBe('PUT');
        req.flush(mockBackOffice);
    });

    it('should export excel', () => {
        const mockExcelBlob = new Blob([''], { type: 'application/vnd.ms-excel' });
        service.exportExcel({}, []).subscribe((resp) => {
            expect(resp.body).toEqual(mockExcelBlob);
        });
        const req = httpMock.expectOne(`${resourceUrl}/back-offices/exports`);
        expect(req.request.method).toBe('GET');
        req.flush(mockExcelBlob);
    });

});
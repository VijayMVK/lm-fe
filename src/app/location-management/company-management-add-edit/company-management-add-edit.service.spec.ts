import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { CompanyManagementAddEditService } from './company-management-add-edit.service';
import { environment } from 'src/environments/environment';
import { ICompanyDetails } from '../models/company-details.model';
import { ICompanyRequestParameter } from '../models/company-general-info.model';

describe('CompanyManagementAddEditService - Save Methods', () => {
    let service: CompanyManagementAddEditService;
    let httpMock: HttpTestingController;
    const apiUrl = environment.serverApiUrl + 'api' + '/sm';

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [HttpClientTestingModule],
            providers: [CompanyManagementAddEditService],
        });
        service = TestBed.inject(CompanyManagementAddEditService);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpMock.verify();
    });

    describe('saveCompanyAsDraft', () => {
        it('should make a POST request when no ID is provided', () => {
            const dummyResponse = {};
            const company = { name: 'Company A' } as ICompanyDetails;
            const reqParam = { lang: 'en' } as unknown as ICompanyRequestParameter;

            service.saveCompanyAsDraft(company, reqParam).subscribe((res) => {
                expect(res.body).toEqual(dummyResponse);
            });

            const req = httpMock.expectOne(`${apiUrl}/companies?lang=en`);
            expect(req.request.method).toBe('POST');
            expect(req.request.body).toEqual(company);
            req.flush(dummyResponse);
        });

        it('should make a PUT request when an ID is provided', () => {
            const dummyResponse = {};
            const company = { name: 'Company A' } as ICompanyDetails;
            const reqParam = { lang: 'en' } as unknown as ICompanyRequestParameter;

            service.saveCompanyAsDraft(company, reqParam, 1).subscribe((res) => {
                expect(res.body).toEqual(dummyResponse);
            });

            const req = httpMock.expectOne(`${apiUrl}/companies/1/draft?lang=en`);
            expect(req.request.method).toBe('PUT');
            expect(req.request.body).toEqual(company);
            req.flush(dummyResponse);
        });
    });

    describe('saveCompanyAsApprove', () => {
        it('should make a POST request when no ID is provided', () => {
            const dummyResponse = {};
            const company = { name: 'Company B' } as ICompanyDetails;
            const reqParam = { lang: 'en' } as unknown as ICompanyRequestParameter;

            service.saveCompanyAsApprove(company, reqParam).subscribe((res) => {
                expect(res.body).toEqual(dummyResponse);
            });

            const req = httpMock.expectOne(`${apiUrl}/companies/submitted?lang=en`);
            expect(req.request.method).toBe('POST');
            expect(req.request.body).toEqual(company);
            req.flush(dummyResponse);
        });

        it('should make a PUT request when an ID is provided', () => {
            const dummyResponse = {};
            const company = { name: 'Company B' } as ICompanyDetails;
            const reqParam = { lang: 'en' } as unknown as ICompanyRequestParameter;

            service.saveCompanyAsApprove(company, reqParam, 2).subscribe((res) => {
                expect(res.body).toEqual(dummyResponse);
            });

            const req = httpMock.expectOne(`${apiUrl}/companies/2/approve?lang=en`);
            expect(req.request.method).toBe('PUT');
            expect(req.request.body).toEqual(company);
            req.flush(dummyResponse);
        });
    });

    describe('saveCompanyAsSubmit', () => {
        it('should make a POST request when no ID is provided', () => {
            const dummyResponse = {};
            const company = { name: 'Company C' } as ICompanyDetails;
            const reqParam = { lang: 'en' } as unknown as ICompanyRequestParameter;

            service.saveCompanyAsSubmit(company, reqParam).subscribe((res) => {
                expect(res.body).toEqual(dummyResponse);
            });

            const req = httpMock.expectOne(`${apiUrl}/companies/pending?lang=en`);
            expect(req.request.method).toBe('POST');
            expect(req.request.body).toEqual(company);
            req.flush(dummyResponse);
        });

        it('should make a PUT request when an ID is provided', () => {
            const dummyResponse = {};
            const company = { name: 'Company C' } as ICompanyDetails;
            const reqParam = { lang: 'en' } as unknown as ICompanyRequestParameter;

            service.saveCompanyAsSubmit(company, reqParam, 3).subscribe((res) => {
                expect(res.body).toEqual(dummyResponse);
            });

            const req = httpMock.expectOne(`${apiUrl}/companies/3/submit?lang=en`);
            expect(req.request.method).toBe('PUT');
            expect(req.request.body).toEqual(company);
            req.flush(dummyResponse);
        });
    });

    it('should get countries', () => {
        const mockCountries = [{ id: 1, name: 'Country1' }, { id: 2, name: 'Country2' }];

        service.getCountries().subscribe(res => {
            expect(res).toEqual(mockCountries);
        });

        const req = httpMock.expectOne(`${apiUrl}/location-countries`);
        expect(req.request.method).toBe('GET');
        req.flush(mockCountries);
    });

    it('should get regions', () => {
        const countryId = 1;
        const mockResponse = { countryId, regions: [] };

        service.getRegions(countryId).subscribe(res => {
            expect(res.body).toEqual(mockResponse);
        });

        const req = httpMock.expectOne(`${apiUrl}/regions/countries/${countryId}`);
        expect(req.request.method).toBe('GET');
        req.flush(mockResponse);
    });

    it('should get subregions', () => {
        const countryId = 1;
        const regionId = 2;
        const mockResponse = { countryId, subregions: [] };

        service.getSubregions(countryId, regionId).subscribe(res => {
            expect(res.body).toEqual(mockResponse);
        });

        const req = httpMock.expectOne(req =>
            req.url === `${apiUrl}/subregions/countries/${countryId}` &&
            req.params.get('regionId') === regionId.toString()
        );
        expect(req.request.method).toBe('GET');
        req.flush(mockResponse);
    });

    it('should get divisions', () => {
        const mockDivisions = [{ id: 1, name: 'Division1' }];

        service.getDivisions().subscribe(res => {
            expect(res).toEqual(mockDivisions);
        });

        const req = httpMock.expectOne(`${apiUrl}/company/divisions`);
        expect(req.request.method).toBe('GET');
        req.flush(mockDivisions);
    });

    it('should get clusters', () => {
        const mockClusters = [{ id: 1, name: 'Cluster1' }];

        service.getClusters().subscribe(res => {
            expect(res).toEqual(mockClusters);
        });

        const req = httpMock.expectOne(`${apiUrl}/company/clusters`);
        expect(req.request.method).toBe('GET');
        req.flush(mockClusters);
    });

    it('should get currencies', () => {
        const mockCurrencies = [{ id: 1, code: 'USD' }];

        service.getCurrencies().subscribe(res => {
            expect(res).toEqual(mockCurrencies);
        });

        const req = httpMock.expectOne(`${apiUrl}/location-currencies`);
        expect(req.request.method).toBe('GET');
        req.flush(mockCurrencies);
    });

    it('should check duplicate field async', () => {
        const reqParams = { field: 'name', value: 'Test' };
        const mockResponse = { duplicate: false };

        service.checkDuplicateFieldAsync(reqParams).subscribe(res => {
            expect(res.body).toEqual(mockResponse);
        });

        const req = httpMock.expectOne(r =>
            r.url === `${apiUrl}/companies/duplicates` &&
            r.params.get('field') === 'name' &&
            r.params.get('value') === 'Test'
        );
        expect(req.request.method).toBe('GET');
        req.flush(mockResponse);
    });

    it('should get history', () => {
        const reqParams = { companyId: '123' };
        const mockResponse = [{ id: 1, change: 'updated' }];

        service.getHistory(reqParams).subscribe(res => {
            expect(res.body).toEqual(mockResponse);
        });

        const req = httpMock.expectOne(r =>
            r.url === `${apiUrl}/company-history` &&
            r.params.get('companyId') === '123'
        );
        expect(req.request.method).toBe('GET');
        req.flush(mockResponse);
    });

    it('should get groups', () => {
        const mockGroups = ['Group1', 'Group2'];

        service.getGroups().subscribe(res => {
            expect(res.body).toEqual(mockGroups);
        });

        const req = httpMock.expectOne(`${apiUrl}/enums/groups`);
        expect(req.request.method).toBe('GET');
        req.flush(mockGroups);
    });
});

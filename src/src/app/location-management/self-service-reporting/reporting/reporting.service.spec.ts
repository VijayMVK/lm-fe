import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ReportingService } from './reporting.service';
import { environment } from 'src/environments/environment';
import { REPORT_CONFIGURATION_FORM_SECTIONS } from 'app/location-management/utils/self-service-reports/report-configuration-form-fields.constants';
import { ICountryParameter, IReportConfiguration } from 'app/location-management/utils/report-configuration.model';
import { _isEqual } from 'app/lodash-utils/utils';

describe('ReportingService', () => {
    let service: ReportingService;
    let httpMock: HttpTestingController;
    const baseUrl = environment.serverApiUrl + 'api';

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [HttpClientTestingModule],
            providers: [ReportingService]
        });
        service = TestBed.inject(ReportingService);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpMock.verify();
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should return correct form section using getFormSection', () => {
        const reportName = REPORT_CONFIGURATION_FORM_SECTIONS[0].name;
        const result = service.getFormSection(reportName);
        expect(result).toEqual(REPORT_CONFIGURATION_FORM_SECTIONS.find(x => _isEqual(x.name, reportName)));
    });

    it('should call getReporting with parameters', () => {
        const params = { key: 'value' };

        service.getReporting(params).subscribe(response => {
            expect(response.body).toEqual({ some: 'data' });
        });

        const req = httpMock.expectOne(req =>
            req.url === `${baseUrl}/sm/ssr/reports/report-types` &&
            req.params.has('key') &&
            req.params.get('key') === 'value'
        );

        expect(req.request.method).toBe('GET');
        req.flush({ some: 'data' });
    });


    it('should call getSubRegions', () => {
        service.getSubRegions().subscribe(response => {
            expect(response.body).toEqual([{ id: 1 }]);
        });

        const req = httpMock.expectOne(`${baseUrl}/sm/subregions`);
        expect(req.request.method).toBe('GET');
        req.flush([{ id: 1 }]);
    });

    it('should call getCountriesBySubRegion with params', () => {
        const params = { subRegionId: 2 };
        service.getCountriesBySubRegion(params).subscribe(response => {
            expect(response.body).toEqual([{ id: 'country' }]);
        });

        const req = httpMock.expectOne(req =>
            req.url === `${baseUrl}/sm/ssr/countries` &&
            req.params.get('subRegionId') === '2'
        );

        expect(req.request.method).toBe('GET');
        expect(req.request.params.get('subRegionId')).toBe('2');
        req.flush([{ id: 'country' }]);
    });

    it('should call getCompanies with params', () => {
        const params: ICountryParameter = {
            countries: [1],
            subregions: [2]
        };
        service.getCompanies(params).subscribe(response => {
            expect(response.body).toEqual([{ id: 'company' }]);
        });

        const req = httpMock.expectOne(req =>
            req.url === `${baseUrl}/sm/ssr/companies` &&
            req.params.get('countries') === '1' &&
            req.params.get('subregions') === '2'
        );

        expect(req.request.method).toBe('GET');
        expect(req.request.params.get('countries')).toBe("1");
        req.flush([{ id: 'company' }]);
    });

    it('should call reportingPreview with POST and blob response', () => {
        const params = { report: 'summary' };
        service.reportingPreview(params).subscribe(response => {
            expect(response.body).toEqual(new Blob(['PDF']));
        });

        const req = httpMock.expectOne(req =>
            req.url === `${baseUrl}/sm/ssr/templates` &&
            req.params.get('report') === 'summary'
        );

        expect(req.request.method).toBe('POST');
        expect(req.request.body).toEqual(params);
        req.flush(new Blob(['PDF']));
    });

    it('should call reportingConfiguration with correct URL and payload', () => {
        const config: IReportConfiguration = { reportName: 'monthly' } as unknown as IReportConfiguration;
        const reportType = 'MONTHLY';

        service.reportingConfiguration(config, reportType).subscribe(response => {
            expect(response.body).toEqual(new Blob(['configured']));
        });

        const req = httpMock.expectOne(`${baseUrl}/sm/ssr/reports?reportType=${reportType}`);
        expect(req.request.method).toBe('POST');
        expect(req.request.body).toEqual(config);
        req.flush(new Blob(['configured']));
    });
});

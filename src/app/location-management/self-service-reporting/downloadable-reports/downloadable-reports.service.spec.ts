import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { DownloadableReportsService } from './downloadable-reports.service';
import { environment } from 'src/environments/environment';

describe('DownloadableReportsService', () => {
    let service: DownloadableReportsService;
    let httpMock: HttpTestingController;
    const baseUrl = `${environment.serverApiUrl}api`;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [HttpClientTestingModule],
            providers: [DownloadableReportsService]
        });

        service = TestBed.inject(DownloadableReportsService);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpMock.verify();
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should call getDownloadableReports with query params', () => {
        const params = { key: 'value' };

        service.getDownloadableReports(params).subscribe(res => {
            expect(res.body).toEqual([{ id: 'op1' }]);
        });

        const req = httpMock.expectOne(req =>
            req.url === `${baseUrl}/sm/ssr/reports` &&
            req.params.get('key') === 'value'
        );

        expect(req.request.method).toBe('GET');
        req.flush([{ id: 'op1' }]);
    });

    it('should call downloadableReportsPreview with POST and blob response', () => {
        const id = 'report-123';
        const params = { type: 'summary' };

        service.downloadableReportsPreview(id, params).subscribe(res => {
            expect(res.body).toBeInstanceOf(Blob);
        });

        const req = httpMock.expectOne(req =>
            req.url === `${baseUrl}/sm/ssr/reports/${id}` &&
            req.params.get('type') === 'summary'
        );

        expect(req.request.method).toBe('POST');
        expect(req.request.responseType).toBe('blob');
        expect(req.request.body).toEqual(params);

        req.flush(new Blob(['mock-blob-content']));
    });
});

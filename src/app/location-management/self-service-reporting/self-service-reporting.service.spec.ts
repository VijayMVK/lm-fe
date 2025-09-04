import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { SelfServiceReportingService } from './self-service-reporting.service';
import { environment } from 'src/environments/environment';

describe('SelfServiceReportingService', () => {
    let service: SelfServiceReportingService;
    let httpMock: HttpTestingController;

    const mockResponse = true;
    const apiUrl = environment.serverApiUrl + 'api/sm/ssr/report-notification';

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [HttpClientTestingModule],
            providers: [SelfServiceReportingService]
        });

        service = TestBed.inject(SelfServiceReportingService);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpMock.verify();
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should return notification status (no params)', () => {
        service.getNotification().subscribe(response => {
            expect(response.body).toBe(mockResponse);
        });

        const req = httpMock.expectOne(req =>
            req.method === 'GET' && req.url === apiUrl
        );

        expect(req.request.params.keys().length).toBe(0);
        req.flush(mockResponse);
    });

    it('should return notification status (with params)', () => {
        const params = { userId: '123' };

        service.getNotification(params).subscribe(response => {
            expect(response.body).toBe(mockResponse);
        });

        const req = httpMock.expectOne(request =>
            request.method === 'GET' &&
            request.url === apiUrl &&
            request.params.get('userId') === '123'
        );

        expect(req.request.params.has('userId')).toBe(true);
        req.flush(mockResponse);
    });
});

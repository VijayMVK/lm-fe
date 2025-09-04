import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { LocationSizeOverviewMassUpdateDialogService } from './location-size-overview-mass-update-dialog.service';
import { ICompany } from 'app/location-management/utils/models/company.model';
import { IRegion } from 'app/location-management/utils/models/region.model'
import { environment } from 'src/environments/environment';

describe('LocationSizeOverviewMassUpdateDialogService', () => {
    let service: LocationSizeOverviewMassUpdateDialogService;
    let httpMock: HttpTestingController;

    const baseUrl = environment.serverApiUrl + 'api' + '/sm';

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [HttpClientTestingModule],
            providers: [LocationSizeOverviewMassUpdateDialogService]
        });

        service = TestBed.inject(LocationSizeOverviewMassUpdateDialogService);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpMock.verify();
    });

    it('should retrieve subregions', () => {
        const mockResponse: IRegion[] = [
            { id: 1, shortName: 'Subregion 1' },
            { id: 2, shortName: 'Subregion 2' }
        ];

        service.getSubregions().subscribe(response => {
            expect(response.body).toEqual(mockResponse);
        });

        const req = httpMock.expectOne(`${baseUrl}/location-size/subregions`);
        expect(req.request.method).toBe('GET');
        req.flush(mockResponse);
    });

    it('should retrieve companies by subregion', () => {
        const mockResponse: ICompany[] = [
            { id: 1, name: 'Company 1' },
            { id: 2, name: 'Company 2' }
        ];

        service.getCompanies({ subregionId: 1 }).subscribe(response => {
            expect(response.body).toEqual(mockResponse);
        });

        const req = httpMock.expectOne(`${baseUrl}/location-size/companies-bySubregion?subregionId=1`);
        expect(req.request.method).toBe('GET');
        req.flush(mockResponse);
    });

    it('should download template', () => {
        const mockBlob = new Blob(['template content'], { type: 'application/octet-stream' });

        service.downloadTemplate({ someParam: 'value' }).subscribe(response => {
            expect(response.body).toEqual(mockBlob);
            expect(response.type).toBe(4); // Check if response is of type 'blob'
        });

        const req = httpMock.expectOne(`${baseUrl}/location-size/templates`);
        expect(req.request.method).toBe('POST');
        req.flush(mockBlob);
    });

    it('should upload template', () => {
        const mockResponse = 1;

        service.uploadTemplate({ someParam: 'value' }, new FormData()).subscribe(response => {
            expect(response.body).toBe(mockResponse);
        });

        const req = httpMock.expectOne(`${baseUrl}/location-size/uploads?someParam=value`);
        expect(req.request.method).toBe('POST');
        req.flush(mockResponse);
    });

    it('should process uploaded file', () => {
        const fileId = 123;

        service.processUploadedFile(fileId).subscribe(response => {
            expect(response['status']).toBe(200);
        });

        const req = httpMock.expectOne(`${baseUrl}/location-size/uploads/${fileId}`);
        expect(req.request.method).toBe('POST');
        req.flush({}, { status: 200, statusText: 'OK' });
    });

    it('should get file status', () => {
        const fileId = 123;

        service.getFileStatus(fileId).subscribe(response => {
            expect(response['status']).toBe(200);
        });

        const req = httpMock.expectOne(`${baseUrl}/location-size/uploads/${fileId}/status`);
        expect(req.request.method).toBe('POST');
        req.flush({}, { status: 200, statusText: 'OK' });
    });

    it('should download errors file', () => {
        const fileId = 123;
        const mockBlob = new Blob(['error content'], { type: 'application/octet-stream' });

        service.downloadErrosFile(fileId).subscribe(response => {
            expect(response.body).toEqual(mockBlob);
            expect(response.type).toBe(4); // Check if response is of type 'blob'
        });

        const req = httpMock.expectOne(`${baseUrl}/location-size/uploads/${fileId}/errors`);
        expect(req.request.method).toBe('GET');
        req.flush(mockBlob);
    });
});

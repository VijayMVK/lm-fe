import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { LocationLayoutThumbnailViewComponent } from './location-layout-thumbnail-view.component';
import { LocationLayoutEditViewService } from '../location-layout-edit-view.service';
import { LocationLayoutEditViewDataService } from '../location-layout-edit-view-data.service';
import { AlertService } from 'app/location-management/utils/services/alert.service';
import { LocationLayoutPermissionsService } from 'app/location-management/utils/location-layout-permissions.service';
import { ParsingInProgressService } from 'app/location-management/parsing-in-progress-dialog/parsing-in-progress.service';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { LocationLayoutPrintService } from '../location-layout-print.service';
import { HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { ILayoutFile } from 'app/location-management/models/layouts-files.model';
import { LAYOUT_CAROUSEL_ITEMS } from 'app/location-management/utils/location-carousel.constants';
import { ILayoutVersion } from 'app/location-management/models/layouts-versions.model';
import { LocationLayoutModule } from '../../../location-layout/location-layout.module';

describe('LocationLayoutThumbnailViewComponent', () => {
    let component: LocationLayoutThumbnailViewComponent;
    let fixture: ComponentFixture<LocationLayoutThumbnailViewComponent>;
    let mockLocationLayoutEditViewService: jest.Mocked<LocationLayoutEditViewService>;
    let mockLocationLayoutEditViewDataService: jest.Mocked<LocationLayoutEditViewDataService>;
    let mockAlertService: jest.Mocked<AlertService>;
    let mockLocationLayoutPermissionsService: jest.Mocked<LocationLayoutPermissionsService>;
    let mockParsingInProgressService: jest.Mocked<ParsingInProgressService>;
    let mockHelperService: jest.Mocked<HelperService>;
    let mockLocationLayoutPrintService: jest.Mocked<LocationLayoutPrintService>;

    beforeEach(async () => {
        mockLocationLayoutEditViewService = {
            getFiles: jest.fn(),
            markFiles: jest.fn(),
            downloadFile: jest.fn(),
        } as unknown as jest.Mocked<LocationLayoutEditViewService>;

        mockAlertService = {
            error: jest.fn(),
            success: jest.fn()
        } as unknown as jest.Mocked<AlertService>;

        mockLocationLayoutPermissionsService = {
            isGuestAtMost: jest.fn().mockReturnValue(false)
        } as unknown as jest.Mocked<LocationLayoutPermissionsService>;

        mockParsingInProgressService = {
            openParsingInProgressDialog: jest.fn(),
            closeParsingInProgressDialog: jest.fn()
        } as unknown as jest.Mocked<ParsingInProgressService>;

        mockHelperService = {
            detectChanges: jest.fn(),
            sort: jest.fn().mockReturnValue(['createdDate', -1])
        } as unknown as jest.Mocked<HelperService>;

        mockLocationLayoutPrintService = {
            printFiles: jest.fn()
        } as unknown as jest.Mocked<LocationLayoutPrintService>;

        await TestBed.configureTestingModule({
            imports: [LocationLayoutModule],
            providers: [
                { provide: LocationLayoutEditViewService, useValue: mockLocationLayoutEditViewService },
                { provide: LocationLayoutEditViewDataService },
                { provide: AlertService, useValue: mockAlertService },
                { provide: LocationLayoutPermissionsService, useValue: mockLocationLayoutPermissionsService },
                { provide: ParsingInProgressService, useValue: mockParsingInProgressService },
                { provide: HelperService, useValue: mockHelperService },
                { provide: LocationLayoutPrintService, useValue: mockLocationLayoutPrintService },
            ]
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(LocationLayoutThumbnailViewComponent);
        component = fixture.componentInstance;
        component.layout = { id: 1 } as ILayoutVersion;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should filter selected files on onSelect', () => {
        const files: ILayoutFile[] = [{ id: 1, isSelected: true } as ILayoutFile];
        component.thumbnails = files;
        component.onSelect();
        expect(component.selectedFiles).toEqual(files);
    });

    it('should reset thumbnails and selectedFiles on getLocationLayouts', () => {
        const files: ILayoutFile[] = [{ id: 1 } as ILayoutFile];
        component.layout = <ILayoutVersion>{ id: 1 };
        mockLocationLayoutEditViewService.getFiles.mockReturnValue(of(new HttpResponse({ body: files })));
        jest.spyOn(component, 'resetSelectedLocations');
        (component as any).getLocationLayouts();
        expect(component.thumbnails).toEqual(files);
        expect(component.resetSelectedLocations).toHaveBeenCalled();
    });

    it('should handle errors in getLocationLayouts', () => {
        const errorResponse = new HttpErrorResponse({ error: { message: 'Error occurred' }, status: 500 });
        mockLocationLayoutEditViewService.getFiles.mockReturnValue(throwError(() => errorResponse));
        (component as any).getLocationLayouts();
        expect(mockAlertService.error).toHaveBeenCalledWith('Error occurred', null, null);
    });

    it('should return request params from getRequestParams', () => {
        const search = 'query';
        const sort = ['createdDate,desc'];
        mockHelperService.sort.mockReturnValue(sort);
        component.currentSearch = search;
        expect(component.getRequestParams()).toEqual({ query: search, sort });
    });

    it('should reset selected files and emit on resetSelectedLocations', () => {
        jest.spyOn(component, 'emitSelectedFiles');
        component.resetSelectedLocations();
        expect(component.selectedFiles).toEqual([]);
        expect(component.emitSelectedFiles).toHaveBeenCalled();
    });

    it('should emit selectedFiles on emitSelectedFiles', () => {
        jest.spyOn(component.onFileSelect, 'next');
        component.emitSelectedFiles();
        expect(component.onFileSelect.next).toHaveBeenCalledWith(component.selectedFiles);
    });

    it('should set file details on openFileDetail', () => {
        const file: ILayoutFile = { id: 1 } as ILayoutFile;
        jest.spyOn(component.locationLayoutEditViewDataService, 'setFileDetails');
        component.openFileDetail(file, true);
        expect(component.locationLayoutEditViewDataService.setFileDetails).toHaveBeenCalledWith(file);
    });

    it('should determine if menu option is visible', () => {
        mockLocationLayoutPermissionsService.isGuestAtMost.mockReturnValue(false);
        component.isPageInEditMode = true;
        component.layout = { id: 1 } as ILayoutVersion;
        expect(component.isMenuOptionVisible()).toBeTruthy();
    });

    it('should handle file download', () => {
        const file: ILayoutFile = { id: 1, fileType: 'pdf' } as ILayoutFile;
        const blob = new Blob(['data'], { type: 'application/pdf' });
        const mockResponse = {
            body: blob,
            headers: new Map().set('filename', 'test.pdf')
        };
        mockLocationLayoutEditViewService.downloadFile.mockReturnValue(of(mockResponse));
        component.downloadFile(file);
        expect(mockParsingInProgressService.openParsingInProgressDialog).toHaveBeenCalledWith(LAYOUT_CAROUSEL_ITEMS);
    });

    it('should handle errors in file download', () => {
        const errorResponse = new HttpErrorResponse({ error: { message: 'Download error' }, status: 500 });
        mockLocationLayoutEditViewService.downloadFile.mockReturnValue(throwError(() => errorResponse));
        component.downloadFile({ id: 1 } as ILayoutFile);
        expect(mockParsingInProgressService.closeParsingInProgressDialog).toHaveBeenCalled();
        expect(mockAlertService.error).toHaveBeenCalledWith('Download error', null, null);
    });

    it('should mark file for deletion or restore', () => {
        const file: ILayoutFile = { id: 1, pendingDeletion: false } as ILayoutFile;
        const params = { locationLayoutPackageId: 1, fileIds: [1] };
        mockLocationLayoutEditViewService.markFiles.mockReturnValue(of(null));
        component.markFile(file);
        expect(mockLocationLayoutEditViewService.markFiles).toHaveBeenCalledWith(params);
    });

    it('should handle errors in markFile', () => {
        const errorResponse = new HttpErrorResponse({ error: { message: 'Mark error' }, status: 500 });
        mockLocationLayoutEditViewService.markFiles.mockReturnValue(throwError(() => errorResponse));
        component.markFile({ id: 1 } as ILayoutFile);
        expect(mockAlertService.error).toHaveBeenCalledWith('Mark error', null, null);
    });

    it('should print file', () => {
        const file: ILayoutFile = { id: 1 } as ILayoutFile;
        component.printFile(file);
        expect(mockLocationLayoutPrintService.printFiles).toHaveBeenCalledWith([file]);
    });

    it('should determine if file is a PDF', () => {
        const file: ILayoutFile = { fileType: 'pdf' } as ILayoutFile;
        expect(component.isPDF(file)).toBeTruthy();
    });

    it('should determine if user is guest at most', () => {
        mockLocationLayoutPermissionsService.isGuestAtMost.mockReturnValue(true);
        expect(component.isGuestAtMost()).toBeTruthy();
    });

    it('should display success message on onSuccess', () => {
        component.onSuccess('test');
        expect(mockAlertService.success).toHaveBeenCalledWith('The file has been successfully test!', null, null);
    });

    it('should display error message on onError', () => {
        component.onError('test error');
        expect(mockAlertService.error).toHaveBeenCalledWith('test error', null, null);
    });

    it('should call getLocationLayouts when selectedLayout is set', () => {
        const mockResponse = { body: [] };
        jest.spyOn(mockLocationLayoutEditViewService, 'getFiles').mockReturnValue(of(new HttpResponse(mockResponse)));
        component.selectedLayout = { id: 1 } as ILayoutVersion;
        component.ngOnInit();
        expect(mockLocationLayoutEditViewService.getFiles).toHaveBeenCalledWith(1, component.getRequestParams());
    });

    it('should handle successful getLocationLayouts response', () => {
        const mockResponse = { body: [<ILayoutFile><unknown>{ id: '1', name: 'test' }] };
        jest.spyOn(mockLocationLayoutEditViewService, 'getFiles').mockReturnValue(of(new HttpResponse(mockResponse)));
        component.selectedLayout = { id: 1 } as ILayoutVersion;
        (component as any).getLocationLayouts();
        expect(component.thumbnails).toEqual(mockResponse.body);
        expect(component.selectedFiles).toEqual([]);
        expect(mockHelperService.detectChanges).toHaveBeenCalled();
    });
});
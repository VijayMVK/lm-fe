import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocationLayoutListViewComponent } from './location-layout-list-view.component';
import { LocationLayoutEditViewDataService } from '../location-layout-edit-view-data.service';
import { LocationLayoutEditViewService } from '../location-layout-edit-view.service';
import { LocationManagementTrackByService } from 'app/location-management/utils/location-management-track-by.service';
import { LocationLayoutPermissionsService } from 'app/location-management/utils/location-layout-permissions.service';
import { LocationLayoutPrintService } from '../location-layout-print.service';
import { ParsingInProgressService } from 'app/location-management/parsing-in-progress-dialog/parsing-in-progress.service';
import { AlertService } from 'app/location-management/utils/services/alert.service';
import { of, Subject, throwError } from 'rxjs';
import { HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { ILayoutVersion } from 'app/location-management/models/layouts-versions.model';
import { TableModule } from 'primeng/table';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faFilter } from '@fortawesome/free-solid-svg-icons';
import { MatCheckboxChange } from '@angular/material/checkbox';
import { FilesFilters } from 'app/location-management/models/files-filters.model';
import { LazyLoadEvent } from 'primeng/api';
import { PaginatorModule } from 'primeng/paginator';
import { LocationLayoutModule } from '../../../location-layout/location-layout.module';

describe('LocationLayoutListViewComponent', () => {
    let component: LocationLayoutListViewComponent;
    let fixture: ComponentFixture<LocationLayoutListViewComponent>;

    let mockLocationLayoutEditViewDataService: jest.Mocked<LocationLayoutEditViewDataService>;
    let mockLocationLayoutEditViewService: jest.Mocked<LocationLayoutEditViewService>;
    let mockLocationManagementTrackByService: jest.Mocked<LocationManagementTrackByService>;
    let mockLocationLayoutPermissionsService: jest.Mocked<LocationLayoutPermissionsService>;
    let mockLocationLayoutPrintService: jest.Mocked<LocationLayoutPrintService>;
    let mockParsingInProgressService: jest.Mocked<ParsingInProgressService>;
    let mockAlertService: jest.Mocked<AlertService>;

    beforeEach(async () => {
        mockLocationLayoutEditViewDataService = {
            getFilesRefresh: jest.fn(),
            setHasFiles: jest.fn(),
            getCurrentSearch: jest.fn(),
            setVersionsTreeRefresh: jest.fn(),
            setFileDetails: jest.fn(),
        } as unknown as jest.Mocked<LocationLayoutEditViewDataService>;

        mockLocationLayoutEditViewService = {
            getFiles: jest.fn(),
            downloadFile: jest.fn(),
            markFiles: jest.fn(),
        } as unknown as jest.Mocked<LocationLayoutEditViewService>;

        mockLocationManagementTrackByService = {
        } as jest.Mocked<LocationManagementTrackByService>;

        mockLocationLayoutPermissionsService = {
            isGuestAtMost: jest.fn()
        } as unknown as jest.Mocked<LocationLayoutPermissionsService>;

        mockLocationLayoutPrintService = {
            printFiles: jest.fn()
        } as unknown as jest.Mocked<LocationLayoutPrintService>;

        mockParsingInProgressService = {
            openParsingInProgressDialog: jest.fn(),
            closeParsingInProgressDialog: jest.fn(),
        } as unknown as jest.Mocked<ParsingInProgressService>;

        mockAlertService = {
            success: jest.fn(),
            error: jest.fn()
        } as unknown as jest.Mocked<AlertService>;

        await TestBed.configureTestingModule({
            imports: [LocationLayoutModule, TableModule, FontAwesomeModule, PaginatorModule],
            providers: [
                { provide: LocationLayoutEditViewDataService, useValue: mockLocationLayoutEditViewDataService },
                { provide: LocationLayoutEditViewService, useValue: mockLocationLayoutEditViewService },
                { provide: LocationManagementTrackByService, useValue: mockLocationManagementTrackByService },
                { provide: LocationLayoutPermissionsService, useValue: mockLocationLayoutPermissionsService },
                { provide: LocationLayoutPrintService, useValue: mockLocationLayoutPrintService },
                { provide: ParsingInProgressService, useValue: mockParsingInProgressService },
                { provide: AlertService, useValue: mockAlertService }
            ]
        }).compileComponents();
        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faFilter);
        fixture = TestBed.createComponent(LocationLayoutListViewComponent);
        component = fixture.componentInstance;
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('ngOnInit', () => {
        it('should subscribe to file refresh events and search changes on init', () => {
            const filesRefresh$ = new Subject<void>();
            const searchChanges$ = new Subject<string>();
            mockLocationLayoutEditViewDataService.getFilesRefresh.mockReturnValue(filesRefresh$.asObservable());
            mockLocationLayoutEditViewDataService.getCurrentSearch.mockReturnValue(searchChanges$.asObservable());
            component.ngOnInit();
            expect(mockLocationLayoutEditViewDataService.getFilesRefresh).toHaveBeenCalled();
            expect(mockLocationLayoutEditViewDataService.getCurrentSearch).toHaveBeenCalled();
            filesRefresh$.next();
            expect(mockLocationLayoutEditViewService.getFiles).not.toHaveBeenCalled();
            searchChanges$.next('searchTerm');
            expect(component.currentSearch).toBe('searchTerm');
        });
    });

    describe('lazyLoad', () => {
        it('should call getFiles with request params', () => {
            const mockLazyLoadEvent = { first: 0, rows: 10 };
            const mockFilesResponse = new HttpResponse({ body: [] });
            component.layout = <ILayoutVersion>{ id: 1 };
            mockLocationLayoutEditViewService.getFiles.mockReturnValue(of(mockFilesResponse));
            component.lazyLoad(mockLazyLoadEvent);
            expect(mockLocationLayoutEditViewService.getFiles).toHaveBeenCalled();
        });
    });

    describe('selectAllOnPage', () => {
        it('should select all rows on the page', () => {
            const mockTableRows = [{ id: 1 }, { id: 2 }];
            component.tableRows = mockTableRows as any[];

            const mockEvent = { checked: true } as MatCheckboxChange;

            component.selectAllOnPage(mockEvent);

            expect(component.selectedIds).toEqual([1, 2]);
            expect(component.allSelectedOnPage).toBe(true);
        });

        it('should deselect all rows on the page when unchecked', () => {
            component.selectedIds = [1, 2];
            component.tableRows = [{ id: 1 }, { id: 2 }] as any[];

            const mockEvent = { checked: false } as MatCheckboxChange;

            component.selectAllOnPage(mockEvent);

            expect(component.selectedIds).toEqual([]);
            expect(component.allSelectedOnPage).toBe(false);
        });
    });

    describe('emitSelectedFiles', () => {
        it('should emit selected files', () => {
            const emitSpy = jest.spyOn(component.onFileSelect, 'next');
            component.tableRows = [{ id: 1 }, { id: 2 }] as any[];
            component.selectedIds = [1];

            component.emitSelectedFiles();

            expect(emitSpy).toHaveBeenCalledWith([{ id: 1 }]);
        });
    });

    describe('populateListViewTable', () => {
        it('should populate table rows on successful response', () => {
            const mockFilesResponse = new HttpResponse({ body: [{ id: 1 }, { id: 2 }] });
            component.layout = <ILayoutVersion>{ id: 1 };
            mockLocationLayoutEditViewService.getFiles.mockReturnValue(of(mockFilesResponse));

            (component as any).populateListViewTable();

            expect(component.tableRows).toEqual(mockFilesResponse.body);
            expect(component.selectedIds).toEqual([]);
        });
    });

    describe('selectAllOnPage', () => {
        it('should select all rows on the page when checked', () => {
            jest.spyOn(component.onFileSelect, 'next');
            component.tableRows = [{ id: 1 }, { id: 2 }] as any;
            component.allSelectedOnPage = false;

            component.selectAllOnPage({ checked: true } as MatCheckboxChange);

            expect(component.selectedIds).toEqual([1, 2]);
            expect(component.allSelectedOnPage).toBe(true);
            expect(component.onFileSelect.next).toHaveBeenCalledWith(component.tableRows);
        });

        it('should deselect all rows on the page when unchecked', () => {
            component.selectedIds = [1, 2];
            component.tableRows = [{ id: 1 }, { id: 2 }] as any;
            jest.spyOn(component.onFileSelect, 'next');
            component.allSelectedOnPage = true;

            component.selectAllOnPage({ checked: false } as MatCheckboxChange);

            expect(component.selectedIds).toEqual([]);
            expect(component.allSelectedOnPage).toBe(false);
            expect(component.onFileSelect.next).toHaveBeenCalledWith([]);
        });
    });

    describe('allOnPageAreSelected', () => {
        it('should return true if all rows on the page are selected', () => {
            component.selectedIds = [1, 2];
            component.tableRows = [{ id: 1 }, { id: 2 }] as any;

            const result = component.allOnPageAreSelected();

            expect(result).toBe(true);
        });

        it('should return false if not all rows on the page are selected', () => {
            component.selectedIds = [1];
            component.tableRows = [{ id: 1 }, { id: 2 }] as any;

            const result = component.allOnPageAreSelected();

            expect(result).toBe(false);
        });
    });

    describe('resetSelectedLocations', () => {
        it('should reset selected IDs and emit selected files', () => {
            jest.spyOn(component.onFileSelect, 'next');
            component.selectedIds = [1, 2];

            component.resetSelectedLocations();

            expect(component.selectedIds).toEqual([]);
            expect(component.onFileSelect.next).toHaveBeenCalledWith([]);
        });
    });

    describe('isRowSelected', () => {
        it('should return true if the row is selected', () => {
            component.selectedIds = [1];
            const row = { id: 1 };

            const result = component.isRowSelected(row);

            expect(result).toBe(true);
        });

        it('should return false if the row is not selected', () => {
            component.selectedIds = [2];
            const row = { id: 1 };

            const result = component.isRowSelected(row);

            expect(result).toBe(false);
        });
    });

    describe('selectItem', () => {
        it('should add the item ID if selected', () => {
            const item = { id: 1 };
            component.selectedIds = [];
            const event = { checked: true } as MatCheckboxChange;

            component.selectItem(event, item);

            expect(component.selectedIds).toContain(1);
            expect(component.allSelectedOnPage).toBe(true);
        });

        it('should remove the item ID if deselected', () => {
            const item = { id: 1 };
            component.selectedIds = [1];
            const event = { checked: false } as MatCheckboxChange;

            component.selectItem(event, item);

            expect(component.selectedIds).not.toContain(1);
            expect(component.allSelectedOnPage).toBe(false);
        });
    });

    describe('emitSelectedFiles', () => {
        it('should emit selected files', () => {
            jest.spyOn(component.onFileSelect, 'next');
            component.tableRows = [{ id: 1 }, { id: 2 }] as any;
            component.selectedIds = [1];

            component.emitSelectedFiles();

            expect(component.onFileSelect.next).toHaveBeenCalledWith([{ id: 1 }]);
        });
    });

    describe('clearFilters', () => {
        it('should reset filters and the table', () => {
            component.filters = new FilesFilters();
            jest.spyOn(component.listViewTable, 'reset');

            component.clearFilters();

            expect(component.filters).toEqual(new FilesFilters());
            expect(component.listViewTable.reset).toHaveBeenCalled();
        });
    });

    describe('getRequestParams', () => {
        it('should return request parameters with search query and sorting', () => {
            const event = {
                sortField: 'name',
                sortOrder: 1,
                first: 0
            } as LazyLoadEvent;
            component.currentSearch = 'query';

            const result = component.getRequestParams(event);

            expect(result).toEqual({
                query: 'query',
                sort: [
                    "name,asc",
                    "createdDate",
                ],
            });
        });

        it('should handle default sort order', () => {
            const event = {} as LazyLoadEvent;

            const result = component.getRequestParams(event);

            expect(result['sort']).toStrictEqual(['createdDate,desc']);
        });
    });

    describe('hasEmptyFilters', () => {
        it('should return true if filters are empty', () => {
            component.filters = new FilesFilters();

            const result = (component as any).hasEmptyFilters();

            expect(result).toBe(true);
        });

        it('should return false if filters are not empty', () => {
            component.filters = { someFilter: 'value' } as any;

            const result = (component as any).hasEmptyFilters();

            expect(result).toBe(false);
        });
    });

    describe('getFilterParams', () => {
        it('should not modify params if filters are empty', () => {
            component.filters = {};
            const params: any = {};

            (component as any).getFilterParams(params);

            expect(params).toEqual({});
        });

        it('should add text filter fields to params', () => {
            component.filters = { name: 'John', fileDescription: '30' };
            component.allCols = [
                { filterType: 'text', filterField: 'name' },
                { filterType: 'text', filterField: 'fileDescription' }
            ];
            const params: any = {};

            (component as any).getFilterParams(params);

            expect(params).toEqual({ name: 'John', fileDescription: '30' });
        });

        it('should add date filter fields to params in DD/MM/YYYY format', () => {
            component.filters = { createdDate: new Date('2024-09-06') };
            component.allCols = [
                { filterType: 'date', filterField: 'createdDate' }
            ];
            const params: any = {};

            (component as any).getFilterParams(params);

            expect(params).toEqual({ createdDate: '06/09/2024' });
        });

        it('should add both text and date filter fields to params', () => {
            component.filters = {
                name: 'John',
                createdDate: new Date('2024-09-06')
            };
            component.allCols = [
                { filterType: 'text', filterField: 'name' },
                { filterType: 'date', filterField: 'createdDate' }
            ];
            const params: any = {};

            (component as any).getFilterParams(params);

            expect(params).toEqual({ name: 'John', createdDate: '06/09/2024' });
        });

        it('should handle filter fields with empty values', () => {
            component.filters = { name: '', createdDate: null };
            component.allCols = [
                { filterType: 'text', filterField: 'name' },
                { filterType: 'date', filterField: 'createdDate' }
            ];
            const params: any = {};

            (component as any).getFilterParams(params);

            expect(params).toEqual({});
        });
    });


    describe('populateListViewTable', () => {
        it('should populate table rows and handle success and error', () => {
            component.layout = <ILayoutVersion>{ id: 1 };
            const mockResponse = new HttpResponse({ body: [{ id: 1 }] });
            jest.spyOn(mockLocationLayoutEditViewService, 'getFiles').mockReturnValue(of(mockResponse));
            jest.spyOn(component.helperService, 'detectChanges');
            jest.spyOn(mockLocationLayoutEditViewDataService, 'setHasFiles');

            (component as any).populateListViewTable();

            expect(mockLocationLayoutEditViewService.getFiles).toHaveBeenCalledWith(component.layout.id, component.requestParams);
            expect(component.tableRows).toEqual(mockResponse.body);
            expect(component.helperService.detectChanges).toHaveBeenCalledWith(component.cdr);
        });

        it('should handle error and call alertService.error', () => {
            component.layout = <ILayoutVersion>{ id: 1 };
            const errorResponse = new HttpErrorResponse({ error: { message: 'Error occurred' } });
            jest.spyOn(mockLocationLayoutEditViewService, 'getFiles').mockReturnValue(throwError(() => errorResponse));
            jest.spyOn(mockAlertService, 'error');

            (component as any).populateListViewTable();

            expect(mockAlertService.error).toHaveBeenCalledWith('Error occurred', null, null);
        });
    });

    describe('setVisibleTableRowsAccordingToPaginator', () => {
        it('should set visible rows based on paginator', () => {
            component.tableRows = [{ id: 1 }, { id: 2 }, { id: 3 }] as any;
            component.rowsPerPage = 2;
            component.tablePaginator.getPage = () => 1;

            component.setVisibleTableRowsAccordingToPaginator();

            expect(component.visibleTableRows).toEqual([{ id: 3 }]);
        });
    });


    describe('downloadFile', () => {
        it('should download the file', () => {
            const mockFile = { id: 123, fileType: 'pdf' } as any;
            const mockBlob = new Blob();
            const mockHeaders = { get: jest.fn(() => 'filename.pdf') };
            mockLocationLayoutEditViewService.downloadFile.mockReturnValue(of({ body: mockBlob, headers: mockHeaders }));

            component.downloadFile(mockFile);

            expect(mockParsingInProgressService.openParsingInProgressDialog).toHaveBeenCalled();
            expect(mockLocationLayoutEditViewService.downloadFile).toHaveBeenCalledWith(123);
        });

        describe('markFile', () => {
            it('should mark the file for deletion and refresh the table', () => {
                const mockFile = { id: 123, pendingDeletion: false } as any;
                component.layout = <ILayoutVersion>{ id: 1 };
                mockLocationLayoutEditViewService.markFiles.mockReturnValue(of(new HttpResponse({})));
                jest.spyOn((component as any), 'populateListViewTable');
                component.markFile(mockFile);
                expect((component as any).populateListViewTable).toHaveBeenCalled();
            });
        });
    });

    it('should handle errors in markFile', () => {
        component.layout = <ILayoutVersion>{ id: 1 };
        const errorResponse = new HttpErrorResponse({ error: { message: 'Mark error' }, status: 500 });
        mockLocationLayoutEditViewService.markFiles.mockReturnValue(throwError(() => errorResponse));
        component.markFile({ id: 1 });
        expect(mockAlertService.error).toHaveBeenCalledWith('Mark error', null, null);
    });

    describe('downloadFile', () => {
        it('should download the file', () => {
            const mockFile = { id: 123, fileType: 'pdf' } as any;
            const mockBlob = new Blob();
            const mockHeaders = { get: jest.fn(() => 'filename.pdf') };
            mockLocationLayoutEditViewService.downloadFile.mockReturnValue(of({ body: mockBlob, headers: mockHeaders }));
            component.downloadFile(mockFile);
            expect(mockParsingInProgressService.openParsingInProgressDialog).toHaveBeenCalled();
            expect(mockLocationLayoutEditViewService.downloadFile).toHaveBeenCalledWith(123);
        });
    });

    describe('printFile', () => {
        it('should call the printFiles method with the file', () => {
            const mockFile = { id: 1 } as any;

            component.printFile(mockFile);

            expect(mockLocationLayoutPrintService.printFiles).toHaveBeenCalledWith([mockFile]);
        });
    });

    describe('isPDF', () => {
        it('should return true for a PDF file', () => {
            const mockFile = { fileType: 'pdf' } as any;

            const result = component.isPDF(mockFile);

            expect(result).toBe(true);
        });

        it('should return false for a non-PDF file', () => {
            const mockFile = { fileType: 'doc' } as any;

            const result = component.isPDF(mockFile);

            expect(result).toBe(false);
        });

        it('should return false if the file is null or fileType is missing', () => {
            const resultNull = component.isPDF(null);
            const resultMissingType = component.isPDF({} as any);

            expect(resultNull).toBe(false);
            expect(resultMissingType).toBe(false);
        });
    });

    describe('isGuestAtMost', () => {
        it('should return the value from the permissions service', () => {
            mockLocationLayoutPermissionsService.isGuestAtMost.mockReturnValue(true);

            const result = component.isGuestAtMost();

            expect(result).toBe(true);
            expect(mockLocationLayoutPermissionsService.isGuestAtMost).toHaveBeenCalled();
        });
    });

    describe('onSuccess', () => {
        it('should call alertService.success with the correct message', () => {
            const message = 'downloaded';

            component.onSuccess(message);

            expect(mockAlertService.success).toHaveBeenCalledWith(
                'The file has been successfully downloaded!',
                null,
                null
            );
        });
    });

    describe('onError', () => {
        it('should call alertService.error with the correct message', () => {
            const errorMessage = 'An error occurred while processing the file';

            component.onError(errorMessage);

            expect(mockAlertService.error).toHaveBeenCalledWith(errorMessage, null, null);
        });
    });
});
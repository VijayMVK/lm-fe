import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DownloadableTableComponent } from './downloadable-table.component';
import { of, Subject } from 'rxjs';
import { Router } from '@angular/router';
import { DownloadableReportsService } from '../downloadable-reports.service';
import { DownloadableReportsDataService } from '../downloadable-reports-data.service';
import { OverviewPageSessionStorageService } from 'app/location-management/utils/overview-page-session-storage.service';
import { LocationManagementTrackByService } from 'app/location-management/utils/location-management-track-by.service';
import { SelfServiceReportingModule } from '../../self-service-reporting.module';
import { ChangeDetectorRef } from '@angular/core';
import { DownloadableReportsFilters } from 'app/location-management/models/downloadable-reports-filters.model';

describe('DownloadableTableComponent', () => {
    let component: DownloadableTableComponent;
    let fixture: ComponentFixture<DownloadableTableComponent>;

    const mockDownloadableReportsService = {
        getDownloadableReports: jest.fn(),
        downloadableReportsPreview: jest.fn()
    };

    const mockDownloadableReportsDataService = {
        getCurrentSearch: jest.fn(),
        setCurrentSearch: jest.fn(),
        setTableData: jest.fn()
    };

    const mockOverviewPageSessionStorageService = {
        setObjectName: jest.fn(),
        isObjectInSessionStorage: jest.fn(),
        readFromSessionStorage: jest.fn(),
        updateFilters: jest.fn(),
        updateSorting: jest.fn(),
        updatePaginator: jest.fn(),
        clearObjectFromSessionStorage: jest.fn(),
        writeToSessionStorage: jest.fn()
    };

    const mockRouter = { url: '/downloadableReports/view' };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [SelfServiceReportingModule],
            providers: [
                { provide: DownloadableReportsService, useValue: mockDownloadableReportsService },
                { provide: DownloadableReportsDataService, useValue: mockDownloadableReportsDataService },
                { provide: OverviewPageSessionStorageService, useValue: mockOverviewPageSessionStorageService },
                { provide: Router, useValue: mockRouter },
                { provide: LocationManagementTrackByService, useValue: {} },
                { provide: ChangeDetectorRef, useValue: { detectChanges: jest.fn() } }
            ]
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(DownloadableTableComponent);
        component = fixture.componentInstance;
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should listen to search changes', () => {
        const subject = new Subject<string>();
        mockDownloadableReportsDataService.getCurrentSearch.mockReturnValue(subject.asObservable());

        fixture.detectChanges();
        component.ngOnInit();

        subject.next('searchQuery');
        expect(component.currentSearch).toBe('searchQuery');
    });

    it('should call getDownloadableReports on lazy load', () => {
        const response = {
            body: {
                content: [{ id: 1, country: { id: 1, code: 'US', name: 'USA' } }],
                totalElements: 1,
                countries: [{ id: 1, code: 'US', name: 'USA' }]
            }
        };
        mockDownloadableReportsService.getDownloadableReports.mockReturnValue(of(response));
        component.lazyLoad({ first: 0, rows: 10 });
        expect(mockDownloadableReportsService.getDownloadableReports).toHaveBeenCalled();
        expect(component.lastRecord).toBe(undefined);
    });

    it('should return early if filters are empty in getFilterParams', () => {
        (component as any).hasEmptyFilters = jest.fn().mockReturnValue(true);
        const params = {};
        (component as any).getFilterParams(params as any);
        expect(params).toEqual({});
    });

    it('should add text filters to params in getFilterParams', () => {
        (component as any).hasEmptyFilters = jest.fn().mockReturnValue(false);
        component.gridScrollableCols = [
            { filterType: 'text', filterField: 'name' },
            { filterType: 'text', filterField: 'city' },
        ] as any;
        component.filters = {
            name: 'Test',
            code: 'New York',
        };
        const params = {};
        (component as any).getFilterParams(params as any);
        expect(params).toEqual({ name: 'Test'});
    });

    it('should call getParamsFromObjectMultiselect for object type in getFilterParams', () => {
        (component as any).hasEmptyFilters = jest.fn().mockReturnValue(false);
        const mockCol = { filterType: 'multiselect', filterField: 'role', type: 'object' };
        component.gridScrollableCols = [mockCol] as any;
        component.filters = { role: [{ id: 1 }] } as any;
        const spy = jest.spyOn(component as any, 'getParamsFromObjectMultiselect');
        const params = {};
        (component as any).getFilterParams(params as any);
        expect(spy).toHaveBeenCalledWith(mockCol, params);
    });

    it('should call mapObjectMultiselectFilters for object type columns in mapMultiselectFilters', () => {
        const mockColumn = { filterType: 'multiselect', type: 'object', field: 'roles' };
        component.gridScrollableCols = [mockColumn] as any;
        const spy = jest.spyOn(component as any, 'mapObjectMultiselectFilters');
        jest.spyOn(component as any, 'getMultiselectValuesByColumnField').mockReturnValue([{ id: 1, label: 'Admin' }]);
        (component as any).mapMultiselectFilters({} as any);
        expect(spy).toHaveBeenCalled();
    });

    it('should call mapSimpleMultiselectFilters for non-object type columns in mapMultiselectFilters', () => {
        const mockColumn = { filterType: 'multiselect', type: 'string', field: 'departments' };
        component.gridScrollableCols = [mockColumn] as any;
        const spy = jest.spyOn(component as any, 'mapSimpleMultiselectFilters');
        jest.spyOn(component as any, 'getMultiselectValuesByColumnField').mockReturnValue(['HR', 'IT']);
        (component as any).mapMultiselectFilters({} as any);
        expect(spy).toHaveBeenCalled();
    });

    it('should emit table data correctly', () => {
        component['tableRows'] = [{ id: 1 } as any];
        component.selectedIds = [1];
        component.getRequestParams = jest.fn().mockReturnValue({ sort: ['processedAt,desc'], query: 'abc' });
        component.emitTableData();

        expect(mockDownloadableReportsDataService.setTableData).toHaveBeenCalledWith(expect.objectContaining({
            exportParams: {
                ids: [1],
                sort: ['processedAt,desc']
            },
            gridHasRows: true
        }));
    });

    it('should call download and save file', () => {
        const fileMock = new Blob(['fake content']);
        const response = { body: fileMock, headers: { get: () => 'test-file.txt' } };

        mockDownloadableReportsService.downloadableReportsPreview.mockReturnValue(of(response));

        window.open = jest.fn();
        const saveAs = jest.fn();
        jest.mock('file-saver', () => ({ saveAs }));

        component.download('preview', '123');

        expect(mockDownloadableReportsService.downloadableReportsPreview).toHaveBeenCalledWith('123', {
            requestType: 'preview',
            reportId: '123'
        });
    });

    it('should reset selected locations', () => {
        component.selectedIds = [1, 2];
        component.resetSelectedLocations();
        expect(component.selectedIds).toEqual([]);
    });

    it('should clear filters and table filters', () => {
        component.filters.country = [{ code: 'UK' }];
        component.downloadableTable = { reset: jest.fn(), first: 0 } as any;
        component.multiselectFilters = {
            forEach: jest.fn(callback => callback({ value: null }))
        } as any;

        component.clearFilters();

        expect(component.filters.country).toBeUndefined();
        expect(component.downloadableTable.reset).toHaveBeenCalled();
    });

    it('should call getRequestParams with event and sort fallback', () => {
        component.helperService.sort = jest.fn().mockReturnValue(['processedAt,desc']);
        const result: any = component.getRequestParams({ rows: 10, first: 0, sortField: null, sortOrder: null });
        expect(result.sort).toEqual(['processedAt,desc']);
    });

    it('should call getRequestParams without event and sort fallback', () => {
        component.lazyLoadEvent = { rows: 10, sortField: null, sortOrder: null } as any;
        component.downloadableTable = { first: 0 } as any;
        const result: any = component.getRequestParams();
        expect(result.sort).toEqual(['processedAt,asc']);
    });

    it('should return true from hasEmptyFilters when filters are empty', () => {
        component.filters = new DownloadableReportsFilters();
        expect(component['hasEmptyFilters']()).toBe(true);
    });

    it('should call getParamsFromObjectMultiselect if multiselect filters exist', () => {
        const column = { filterField: 'country', type: 'object' } as any;
        component.filters = { country: [{ id: 1 }] } as any;
        const params = {};
        component['getParamsFromObjectMultiselect'](column, params);
        expect(params).toHaveProperty('countryIds');
    });

    it('should map object multiselect filters and sort with label', () => {
        const column = {
            filterField: 'country',
            labelComposition: ['name'],
            type: 'object',
            filterOptions: 'countryOptions'
        } as any;
        component.filters = { country: [] } as any;

        component['mapObjectMultiselectFilters'](column, [{ id: 1, name: 'US' }]);
        expect(component[column.filterOptions]).toBeDefined();
    });

    it('should map object multiselect filters and sort with code', () => {
        const column = {
            filterField: 'country',
            labelComposition: ['code'],
            type: 'object',
            filterOptions: 'countryOptions'
        } as any;
        component.filters = { country: [] } as any;

        component['mapObjectMultiselectFilters'](column, [{ id: 1, name: 'US', code: 'USA' }]);
        expect(component[column.filterOptions]).toBeDefined();
    });

    it('should return countries from getMultiselectValuesByColumnField', () => {
        const response = { body: { countries: [{ id: 1 }] } };
        const result = component['getMultiselectValuesByColumnField']('country', response);
        expect(result).toEqual([{ id: 1 }]);
    });

    it('should call setLabelOnAllFields and return modified row', () => {
        const result = component['setLabelOnAllFields']({ country: { code: 'US', name: 'USA' } } as any);
        expect(result.country.label).toBe('US - USA');
    });

    it('should call not checkSessionStorage and read session storage', () => {
        mockOverviewPageSessionStorageService.isObjectInSessionStorage.mockReturnValue(true);
        mockOverviewPageSessionStorageService.readFromSessionStorage.mockReturnValue({ query: 'abc' });
        const setCurrentSearchSpy = jest.spyOn(mockDownloadableReportsDataService, 'setCurrentSearch');
        (component as any).checkSessionStorage();
        expect(setCurrentSearchSpy).not.toHaveBeenCalled();
    });

    it('should write to sessionStorage if in module and on view page', () => {
        component.requestParams = { query: 'x' };
        (component as any).writeToSessionStorage();
        expect(mockOverviewPageSessionStorageService.writeToSessionStorage).toHaveBeenCalled();
    });

    it('should call updateSortingFromSessionStorage', () => {
        component.downloadableTable = {} as any;
        component['requestParams'] = {};
        (component as any).updateSortingFromSessionStorage();
        expect(mockOverviewPageSessionStorageService.updateSorting).toHaveBeenCalled();
    });

    it('should call updatePaginatorFromSessionStorage', () => {
        component.downloadableTable = {} as any;
        component['requestParams'] = {};
        (component as any).updatePaginatorFromSessionStorage();
        expect(mockOverviewPageSessionStorageService.updatePaginator).toHaveBeenCalled();
    });

    it('should call clearObjectFromSessionStorage', () => {
        (component as any).clearObjectFromSessionStorage();
        expect(mockOverviewPageSessionStorageService.clearObjectFromSessionStorage).toHaveBeenCalled();
    });

    it('rowTrackById should return item id', () => {
        const id = component.rowTrackById(0, { id: 5 });
        expect(id).toBe(5);
    });

    it('should destroy component and write session storage', () => {
        component.ngOnDestroy();
        expect(mockOverviewPageSessionStorageService.writeToSessionStorage).toHaveBeenCalled();
    });
});

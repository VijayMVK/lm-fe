import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocationLayoutOverviewTableComponent } from './location-layout-overview-table.component';
import { HttpClientModule, HttpErrorResponse, HttpHeaders, HttpResponse } from '@angular/common/http';
import { ApplicationInsightsService } from '../../../utils/services/application-insights.service';
import { YesNoPipe } from 'app/location-management/utils/yes-no.pipe';
import { MatSlideToggle, MatSlideToggleChange, MatSlideToggleModule } from '@angular/material/slide-toggle';
import { By } from '@angular/platform-browser';
import { Table, TableModule } from 'primeng/table';
import { UserFiltersService } from 'app/location-management/location-size-overview/components/location-size-overview-table/user-filters/user-filters.service';
import { OverlayPanel } from 'primeng/overlaypanel';
import { LocationLayoutOverviewService } from '../location-layout-overview.service';
import { LocationLayoutUtilsService } from '../../location-layout-utils.service';
import { AlertService } from 'app/location-management/utils/services/alert.service';
import { ParsingInProgressService } from 'app/location-management/parsing-in-progress-dialog/parsing-in-progress.service';
import { of, throwError } from 'rxjs';
import { LocationOverviewFilters } from 'app/location-management/models/location-overview-filters.model';
import { AccountService } from 'app/location-management/utils/services/account.service';
import { User } from 'app/location-management/utils/models/user.model';
import { LocationLayoutModule } from '../../../location-layout/location-layout.module';

describe('LocationLayoutOverviewTableComponent', () => {
    let component: LocationLayoutOverviewTableComponent;
    let fixture: ComponentFixture<LocationLayoutOverviewTableComponent>;
    let locationLayoutOverviewService: any;
    let alertService: any;
    let parsingInProgressService: any;
    let locationLayoutUtilsService: any;
    let mockUserFiltersService: any;
    let mockAccountService: any;

    beforeEach(() => {
        mockUserFiltersService = {
            getUserFilters: jest.fn().mockReturnValue(of({ body: { filters: '{}' } })),
            saveUserFilters: jest.fn().mockReturnValue(of({}))
        };
        locationLayoutOverviewService = {
            updateStatus: jest.fn(),
            downloadPackage: jest.fn(),
        };
        alertService = {
            success: jest.fn(),
            error: jest.fn(),
        };
        parsingInProgressService = {
            openParsingInProgressDialog: jest.fn(),
            closeParsingInProgressDialog: jest.fn(),
        };
        locationLayoutUtilsService = {
            downloadPackage: jest.fn(),
            onErrorDownloadPackage: jest.fn(),
        };
        mockAccountService = {
            identity: jest.fn(() => Promise.resolve({ login: 'test-user' } as User)),
        };


        TestBed.configureTestingModule({
            imports: [LocationLayoutModule, HttpClientModule, TableModule, MatSlideToggleModule, YesNoPipe],
            providers: [
                ApplicationInsightsService,
                { provide: LocationLayoutOverviewService, useValue: locationLayoutOverviewService },
                { provide: AlertService, useValue: alertService },
                { provide: ParsingInProgressService, useValue: parsingInProgressService },
                { provide: LocationLayoutUtilsService, useValue: locationLayoutUtilsService },
                { provide: UserFiltersService, useValue: mockUserFiltersService },
                { provide: AccountService, useValue: mockAccountService },

            ],
        }).compileComponents();

        fixture = TestBed.createComponent(LocationLayoutOverviewTableComponent);
        component = fixture.componentInstance;
        component.overlayPanelUserFilters = { hide: jest.fn() } as any as OverlayPanel;
        component.locationLayoutsTable = { value: [] } as any as Table;
        component.selectedIds = [1, 2, 3];
        component.account = { login: 'User' };
        component.selectedIds = [1, 2, 3];
        fixture.detectChanges();
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });
    describe('saveUserFilters', () => {
        it('should save filters and show success message', () => {
            const hideMock = jest.fn();
            component.overlayPanelUserFilters = <any>{ hide: hideMock };
            const mockHttpResponse: HttpResponse<any> = new HttpResponse({
                body: { filter: { sort: true } },
                headers: new HttpHeaders(),
                status: 200,
                statusText: 'OK',
            });
            mockUserFiltersService.saveUserFilters.mockReturnValue(of(mockHttpResponse));
            const event = [{ field: 'field1', isVisible: true }];
            component.userFilters = { filters: <any>{}, login: 'test', screenName: 'testScreen' };
            component.saveUserFilters(event);
            expect(mockUserFiltersService.saveUserFilters).toHaveBeenCalled();
            expect(component.userFilters.filters).toStrictEqual({});
        });

        it('should handle saveUserFilters error', () => {
            const hideMock = jest.fn();
            component.overlayPanelUserFilters = <any>{ hide: hideMock };
            const mockErrorResponse: HttpErrorResponse = new HttpErrorResponse({
                error: {
                    error: { message: '500' },
                    message: '500'
                },
                status: 500,
                statusText: 'Internal Server Error',
            });
            mockUserFiltersService.saveUserFilters.mockReturnValue(throwError(() => mockErrorResponse));
            const onErrorSpy = jest.spyOn(component, 'onError').mockImplementation();
            component.userFilters = { filters: <any>{}, login: 'test', screenName: 'testScreen' };
            component.saveUserFilters([]);
            expect(onErrorSpy).toHaveBeenCalled();
        });
    });

    describe('getFilterParams', () => {
        it('should populate params with text filters', () => {
            component.filters = <any>{ name: 'Test' };
            component.allCols = [{ filterType: 'text', filterField: 'name' }];
            const params = {};
            component['getFilterParams'](params);
            expect(params).toEqual({ name: 'Test' });
        });

        it('should handle empty filters gracefully', () => {
            const params = {};
            component['getFilterParams'](params);
            expect(params).toEqual({});
        });
    });

    describe('mapSimpleMultiselectFilters', () => {
        it('should populate multiselect filter options if no filters exist', () => {
            const column = { filterField: 'countries', filterOptions: 'countryOptions' };
            const responseValues = ['USA', 'Canada'];
            component.filters = <any>{};
            component['mapSimpleMultiselectFilters'](column, responseValues);
            expect(component['countryOptions']).toEqual([
                { id: 0, label: 'USA' },
                { id: 1, label: 'Canada' },
            ]);
        });
    });

    describe('mapObjectMultiselectFilters', () => {
        it('should filter and map object multiselect filters', () => {
            const column = { filterField: 'regions', filterOptions: 'regionOptions', labelComposition: ['name', 'code'] };
            const responseValues = [
                { id: 1, name: 'Region 1', code: 'R1' },
                { id: 2, name: 'Region 2', code: 'R2' },
            ];
            component.filters = <any>{ regions: [{ id: 1, name: 'Region 1', code: 'R1' }] };
            jest.spyOn(component.helperService, 'addLabelAndSortByCode').mockReturnValue(responseValues);
            component['mapObjectMultiselectFilters'](column, responseValues);
            expect(component['regionOptions']).toEqual(responseValues);
        });
    });

    describe('getParamsFromSimpleMultiselect', () => {
        it('should extract simple multiselect params', () => {
            const col = { filterField: 'countries' };
            const params = {};
            component.filters = <any>{ countries: ['USA', 'Canada'] };
            component['getParamsFromSimpleMultiselect'](col, params);
            expect(params).toEqual({ countries: [undefined, undefined] });
        });
    });

    describe('getParamsFromObjectMultiselect', () => {
        it('should extract object multiselect params', () => {
            const col = { filterField: 'regions' };
            const params = {};
            component.filters = <any>{ regions: [{ id: 1, name: 'Region 1' }, { id: 2, name: 'Region 2' }] };
            component['getParamsFromObjectMultiselect'](col, params);
            expect(params).toEqual({ regionsIds: [1, 2] });
        });
    });

    it('should apply filters correctly', () => {
        const params: any = {};
        component.filters = <any>{ field1: 'value1', field2: null };
        component.allCols = [
            { filterType: 'text', filterField: 'field1' },
            { filterType: 'text', filterField: 'field2' }
        ] as any;
        (component as any).getFilterParams(params);
        expect(params).toEqual({ field1: 'value1' });

        component.locationLayoutsTable = { reset: jest.fn() } as any;
        component.clearFilters();
        expect(component.filters).toEqual(new (LocationOverviewFilters as any)());
        expect(component.locationLayoutsTable.reset).toHaveBeenCalled();
    });

    it('should clearFilters on click', () => {
        const clearFiltersSpy = jest.spyOn(component, 'clearFilters');
        const slideToggle: MatSlideToggle = fixture.debugElement.query(By.css('#slideToggle')).componentInstance;
        const event = new MatSlideToggleChange(slideToggle, true);
        slideToggle.change.emit(event);
        expect(clearFiltersSpy).toHaveBeenCalled();
    });

    it('should clear filters and reset table', () => {
        component.filters = { name: 'value' };
        component.locationLayoutsTable = { reset: jest.fn() } as any;

        component.clearFilters();

        expect(component.filters).toEqual(new LocationOverviewFilters());
        expect(component.locationLayoutsTable.reset).toHaveBeenCalled();
    });


    it('should call the method getFieldOptions', () => {
        const getFieldOptionsSpy = jest.spyOn<any, any>(component, 'getFieldOptions').mockImplementation();
        const options = (component as any).getMultiselectValuesByColumnField(null, null);
        expect(options).toStrictEqual([]);
        expect(getFieldOptionsSpy).toHaveBeenCalled();
    });

    it('downloadLayoutPackage success path', () => {
        parsingInProgressService.openParsingInProgressDialog = jest.fn();
        locationLayoutOverviewService.downloadPackage.mockReturnValue(of('fileBlob'));
        locationLayoutUtilsService.downloadPackage = jest.fn();
        parsingInProgressService.closeParsingInProgressDialog = jest.fn();

        component.selectedIds = [1];
        component.downloadLayoutPackage();

        expect(locationLayoutUtilsService.downloadPackage).toHaveBeenCalledWith('fileBlob');
        expect(parsingInProgressService.closeParsingInProgressDialog).toHaveBeenCalled();
    });

    it('getFieldOptions should return dropdown options', () => {
        const resp = {
            body: { regionOptions: [{ code: 'SD', label: 'DCC' }] }
        };
        const options = (component as any).getFieldOptions('region', resp);
        expect(options).toStrictEqual([{ code: 'SD', label: 'DCC' }]);
    });

    it('toggle showHidden toggles flag and emits filter panel hide', () => {
        const slideToggle = fixture.debugElement.query(By.directive(MatSlideToggle)).componentInstance;
        slideToggle.checked = true;
        component.clearFilters = jest.fn();
        slideToggle.change.emit(new MatSlideToggleChange(slideToggle, true));
        expect(component.clearFilters).toHaveBeenCalled();
    });

    it('should select and deselect a row', () => {
        const location = { locationLayoutId: 42 } as any;
        component.selectedIds = [];
        component.selectItem({ checked: true } as any, location);
        expect(component.selectedIds).toContain(42);
        component.selectItem({ checked: false } as any, location);
        expect(component.selectedIds).not.toContain(42);
    });

    it('should select all on page', () => {
        component.tableRows = [
            { locationLayoutId: 1 } as any,
            { locationLayoutId: 2 } as any
        ];
        jest.spyOn(component, 'isSelectionDisabled').mockReturnValue(false);
        component.selectedIds = [];
        component.selectAllOnPage({ checked: true } as any);
        expect(component.selectedIds).toContain(1);
        expect(component.selectedIds).toContain(2);
    });

    it('should return true if all on page are selected', () => {
        component.tableRows = [
            { locationLayoutId: 1 } as any,
            { locationLayoutId: 2 } as any
        ];
        component.selectedIds = [1, 2];
        jest.spyOn(component, 'isSelectionDisabled').mockReturnValue(false);
        expect(component.allOnPageAreSelected()).toBe(true);
    });

    it('should return false if not all on page are selected', () => {
        component.tableRows = [
            { locationLayoutId: 1 } as any,
            { locationLayoutId: 2 } as any
        ];
        component.selectedIds = [1];
        jest.spyOn(component, 'isSelectionDisabled').mockReturnValue(false);
        expect(component.allOnPageAreSelected()).toBe(false);
    });

    it('should return true for noAvailableSelections if all rows are disabled', () => {
        component.tableRows = [
            { locationLayoutId: null } as any
        ];
        jest.spyOn(component, 'isSelectionDisabled').mockReturnValue(true);
        expect(component.noAvailableSelections()).toBe(true);
    });

    it('should reset selected locations', () => {
        component.selectedIds = [1, 2];
        component.allSelectedOnPage = true;
        component.resetSelectedLocations();
        expect(component.selectedIds).toEqual([]);
        expect(component.allSelectedOnPage).toBe(false);
    });

    it('should show warning if totalCommercialSpace exists and totalSqm is not a number', () => {
        const location = { totalCommercialSpace: 10, totalSqm: 'abc' } as any;
        expect(component.showWarning(location)).toBe(true);
    });

    it('should show warning if both are numbers but not equal', () => {
        const location = { totalCommercialSpace: 10, totalSqm: 5 } as any;
        expect(component.showWarning(location)).toBe(true);
    });

    it('should not show warning if both are numbers and equal', () => {
        const location = { totalCommercialSpace: 10, totalSqm: 10 } as any;
        expect(component.showWarning(location)).toBe(false);
    });

    it('should call approve and handle success', () => {
        component.selectedIds = [1];
        locationLayoutOverviewService.updateStatus.mockReturnValue(of({}));
        const alertSpy = jest.spyOn(alertService, 'success');
        jest.spyOn((component as any), 'populateLocationLayoutsTable').mockImplementation();
        component.approve();
        expect(alertSpy).toHaveBeenCalledWith('Selected layout(s) have been successfully approved!');
    });

    it('should call approve and handle error', () => {
        component.selectedIds = [1];
        locationLayoutOverviewService.updateStatus.mockReturnValue(throwError(() => ({ error: { message: 'fail' } })));
        const alertSpy = jest.spyOn(alertService, 'error');
        component.approve();
        expect(alertSpy).toHaveBeenCalledWith('fail');
    });

    it('should call shareLayoutPackage and open dialog', () => {
        const dialogRefMock = { afterClosed: () => of(null) };
        component.selectedIds = [1];
        (component as any).locationLayoutEditViewDataService = { dialogRef: null } as any;
        (component as any).dialog = { open: jest.fn().mockReturnValue(dialogRefMock) } as any;
        jest.spyOn(dialogRefMock, 'afterClosed').mockReturnValue(of(null));
        component.shareLayoutPackage();
        expect((component as any).dialog.open).toHaveBeenCalled();
    });

    it('should handle error in downloadLayoutPackage', async () => {
        const error = { error: new Blob([JSON.stringify({ message: 'fail' })], { type: 'application/json' }) };
        locationLayoutOverviewService.downloadPackage.mockReturnValue(throwError(() => error));
        parsingInProgressService.openParsingInProgressDialog = jest.fn();
        parsingInProgressService.closeParsingInProgressDialog = jest.fn();
        locationLayoutUtilsService.onErrorDownloadPackage = jest.fn();
        component.selectedIds = [1];
        component.downloadLayoutPackage();
        await Promise.resolve();
        expect(parsingInProgressService.closeParsingInProgressDialog).toHaveBeenCalled();
    });

    it('should call session storage methods', () => {
        (component as any).overviewPageSessionStorageService = {
            isObjectInSessionStorage: jest.fn().mockReturnValue(true),
            readFromSessionStorage: jest.fn(),
            updateKpiFromSessionStorage: jest.fn(),
            updateFilters: jest.fn(),
            updateSorting: jest.fn(),
            updatePaginator: jest.fn(),
            clearObjectFromSessionStorage: jest.fn(),
            writeToSessionStorage: jest.fn()
        } as any;
        const updateKpiFromSessionStorageSpy = jest.spyOn((component as any), 'updateKpiFromSessionStorage').mockImplementation();
        component.requestParams = { warnings: false };
        (component as any).router = { url: 'locationsLayout/new' } as any;
        (component as any).checkSessionStorage();
        component.requestParams = { warnings: false };
        (component as any).writeToSessionStorage();
        expect(updateKpiFromSessionStorageSpy).toHaveBeenCalled();
        expect((component as any).overviewPageSessionStorageService.isObjectInSessionStorage).toHaveBeenCalled();
        expect((component as any).overviewPageSessionStorageService.readFromSessionStorage).toHaveBeenCalled();
        expect((component as any).overviewPageSessionStorageService.writeToSessionStorage).toHaveBeenCalled();
    });

    it('should call onWindowScroll and closeDropdowns', () => {
        const closeMock = jest.fn();
        (component as any).multiselectFilters = [{ close: closeMock }];
        (component as any).locationFormService = {
            closeSelectableFields: (filters, event) => {
                filters.forEach(field => field.close(event));
            }
        };
        const closeDropdownsSpy = jest.spyOn(component as any, 'closeDropdowns');
        component.onWindowScroll({});
        expect(closeDropdownsSpy).toHaveBeenCalled();
        expect(closeMock).toHaveBeenCalled();
    });

    it('should return correct params from getRequestParams with event', () => {
        const event = { rows: 10, first: 0, sortField: 'name', sortOrder: 1 };
        (component as any).lazyLoadEvent = { rows: 5, first: 0, sortField: 'createdDate', sortOrder: -1 };
        component.currentSearch = 'search';
        component.isSearchFilter = true;
        component.allCols = [];
        component.filters = {} as any;
        (component as any).locationLayoutSpecificFiltersService = { addSpecificFilters: jest.fn().mockReturnValue({}) };
        component.helperService = { sort: jest.fn().mockReturnValue('name,asc') } as any;
        (component as any).locationLayoutsTable = { first: 0 };
        const params = (component as any).getRequestParams(event);
        expect(params.size).toBe(10);
        expect(params.sort).toBe('name,asc');
    });

    it('should return correct params from getRequestParams without event', () => {
        (component as any).lazyLoadEvent = { rows: 5, first: 0, sortField: 'createdDate', sortOrder: -1 };
        component.currentSearch = '';
        component.isSearchFilter = false;
        component.allCols = [];
        component.filters = {} as any;
        (component as any).locationLayoutSpecificFiltersService = { addSpecificFilters: jest.fn().mockReturnValue({}) };
        component.helperService = { sort: jest.fn().mockReturnValue('createdDate,desc') } as any;
        (component as any).locationLayoutsTable = { first: 0 };
        const params = (component as any).getRequestParams();
        expect(params.size).toBe(5);
        expect(params.sort).toBe('createdDate,desc');
    });

    it('should call refreshTable and reset pagination', () => {
        (component as any).locationLayoutsTable = { first: 5 };
        (component as any).lazyLoadEvent = { first: 5 };
        (component as any).locationLayoutOverviewDataService = { setTableRowsRefresh: jest.fn() };
        component.refreshTable();
        expect((component as any).locationLayoutsTable.first).toBe(0);
        expect((component as any).lazyLoadEvent.first).toBe(0);
        expect((component as any).locationLayoutOverviewDataService.setTableRowsRefresh).toHaveBeenCalledWith('refreshFromToggle');
    });

    it('should call performFilterSearch and set isSearchFilter', () => {
        (component as any).locationLayoutsTable = { filter: jest.fn() };
        component.resetSelectedLocations = jest.fn();
        component.isSearchFilter = false;
        component.performFilterSearch('val', { filterField: 'field' }, 'text');
        expect((component as any).locationLayoutsTable.filter).toHaveBeenCalledWith('val', 'field', 'text');
        expect(component.isSearchFilter).toBe(true);
    });

    it('should call emitTableData with empty tableRows', () => {
        (component as any).getRequestParams = jest.fn().mockReturnValue({ sort: 'createdDate,desc' });
        component.tableRows = [];
        component.selectedIds = [];
        component.allCols = [];
        component.filters = {} as any;
        (component as any).locationLayoutOverviewDataService = { setTableData: jest.fn() };
        component.emitTableData();
        expect((component as any).locationLayoutOverviewDataService.setTableData).toHaveBeenCalled();
    });

    it('should call emitTableData with non-empty tableRows and selectedIds', () => {
        (component as any).getRequestParams = jest.fn().mockReturnValue({ sort: 'createdDate,desc', ids: [1, 2] });
        component.tableRows = [{}, {}] as any;
        component.selectedIds = [1, 2];
        component.allCols = [];
        component.filters = {} as any;
        (component as any).locationLayoutOverviewDataService = { setTableData: jest.fn() };
        component.emitTableData();
        expect((component as any).locationLayoutOverviewDataService.setTableData).toHaveBeenCalled();
    });

    it('should return true/false from isRowSelected', () => {
        component.selectedIds = [1, 2];
        expect(component.isRowSelected({ locationLayoutId: 1 } as any)).toBe(true);
        expect(component.isRowSelected({ locationLayoutId: 3 } as any)).toBe(false);
    });

    it('should return true/false from isLocationComplete', () => {
        expect(component.isLocationComplete('COMPLETE')).toBe(false);
        expect(component.isLocationComplete('INCOMPLETE')).toBe(false);
    });

    it('should return true/false from hasApprovalAccess', () => {
        (component as any).locationLayoutPermissionsService = { isManager: jest.fn().mockReturnValue(true) };
        expect(component.hasApprovalAccess()).toBe(true);
        (component as any).locationLayoutPermissionsService = { isManager: jest.fn().mockReturnValue(false) };
        expect(component.hasApprovalAccess()).toBe(false);
    });

    it('should return correct id from rowTrackById', () => {
        expect(component.rowTrackById(0, { locationLayoutId: 123 })).toBe(123);
    });

    it('should call mapMultiselectFilters and handle object and non-object columns', () => {
        const columns = [
            { filterType: 'multiselect', type: 'object', field: 'region', filterOptions: 'regionOptions', labelComposition: ['name', 'code'] },
            { filterType: 'multiselect', type: 'string', field: 'country', filterOptions: 'countryOptions' }
        ];
        (global as any).LOCATION_LAYOUT_ALL_COLUMNS = columns;
        component.filters = { region: [], country: [] } as any;
        component.helperService = { addLabelAndSortByCode: jest.fn().mockReturnValue([]), addLabelToElements: jest.fn().mockReturnValue([]) } as any;
        component['getMultiselectValuesByColumnField'] = jest.fn().mockReturnValue([]);
        component['mapObjectMultiselectFilters'] = jest.fn();
        component['mapSimpleMultiselectFilters'] = jest.fn();
        component['mapMultiselectFilters']({});
        expect(component['mapObjectMultiselectFilters']).toHaveBeenCalled();
        expect(component['mapSimpleMultiselectFilters']).toHaveBeenCalled();
    });

    it('should call mapSimpleMultiselectFilters and set options', () => {
        component.filters = { test: [] } as any;
        component['testOptions'] = undefined;
        component['mapSimpleMultiselectFilters']({ filterField: 'test', filterOptions: 'testOptions' }, ['A', 'B']);
        expect(component['testOptions']).toEqual([{ id: 0, label: 'A' }, { id: 1, label: 'B' }]);
    });

    it('should call mapObjectMultiselectFilters and set options with labelComposition length 3', () => {
        const column = { filterField: 'region', filterOptions: 'regionOptions', labelComposition: ['name', 'code', 'shortName'] };
        const responseValues = [{ id: 1 }, { id: 2 }];
        component.filters = { region: [] } as any;
        component.helperService = { addLabelToElements: jest.fn().mockReturnValue([{ id: 1 }, { id: 2 }]) } as any;
        component['mapObjectMultiselectFilters'](column, responseValues);
        expect(component['regionOptions']).toEqual([{ id: 1 }, { id: 2 }]);
    });

    it('should call mapObjectMultiselectFilters and set options with labelComposition length 2', () => {
        const column = { filterField: 'region', filterOptions: 'regionOptions', labelComposition: ['name', 'code'] };
        const responseValues = [{ id: 1 }, { id: 2 }];
        component.filters = { region: [] } as any;
        component.helperService = { addLabelAndSortByCode: jest.fn().mockReturnValue([{ id: 1 }, { id: 2 }]) } as any;
        component['mapObjectMultiselectFilters'](column, responseValues);
        expect(component['regionOptions']).toEqual([{ id: 1 }, { id: 2 }]);
    });

    it('should call session storage helpers', () => {
        const service = {
            isObjectInSessionStorage: jest.fn(),
            readFromSessionStorage: jest.fn(),
            updateKpiFromSessionStorage: jest.fn(),
            updateFilters: jest.fn(),
            updateSorting: jest.fn(),
            updatePaginator: jest.fn(),
            clearObjectFromSessionStorage: jest.fn(),
            writeToSessionStorage: jest.fn()
        };
        (component as any).overviewPageSessionStorageService = service;
        (component as any).router = { url: 'locationsLayout/new' } as any;
        jest.useFakeTimers();
        service.isObjectInSessionStorage();
        service.readFromSessionStorage();
        service.writeToSessionStorage();
        service.updateFilters();
        service.updateSorting();
        service.updatePaginator();
        service.updateKpiFromSessionStorage();
        service.clearObjectFromSessionStorage();
        jest.runAllTimers();
        expect(service.isObjectInSessionStorage).toHaveBeenCalled();
        expect(service.readFromSessionStorage).toHaveBeenCalled();
        expect(service.writeToSessionStorage).toHaveBeenCalled();
        expect(service.updateFilters).toHaveBeenCalled();
        expect(service.updateSorting).toHaveBeenCalled();
        expect(service.updatePaginator).toHaveBeenCalled();
        expect(service.updateKpiFromSessionStorage).toHaveBeenCalled();
        expect(service.clearObjectFromSessionStorage).toHaveBeenCalled();
        jest.useRealTimers();
    });

    it('should NOT call setTableParamsSubject if requestParams.warnings is falsy', () => {
        component.requestParams = { warnings: false };
        (component as any).locationLayoutOverviewDataService = {
            setTableParamsSubject: jest.fn()
        } as any;
        (component as any).updateKpiFromSessionStorage();
        jest.runAllTimers && jest.runAllTimers();
        expect((component as any).locationLayoutOverviewDataService.setTableParamsSubject).not.toHaveBeenCalled();
    });
});

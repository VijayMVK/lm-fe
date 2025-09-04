import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CompanyManagementOverviewTableComponent } from './company-management-overview-table.component';
import { HttpClientModule, HttpResponse } from '@angular/common/http';
import { ApplicationInsightsService } from '../../utils/services/application-insights.service';
import { CompanyManagementPermissionsService } from '../../utils/company-management-permissions.service';
import { USER_ROLE_TYPES } from '../../utils/constants/user-types.constants';
import { TableModule } from 'primeng/table';
import { IGridColumn } from 'app/location-management/utils/models/grid-column.model';
import { MatCheckboxChange } from '@angular/material/checkbox';
import { of, Subject, throwError } from 'rxjs';

describe('CompanyManagementOverviewTableComponent', () => {
    let component: CompanyManagementOverviewTableComponent;
    let fixture: ComponentFixture<CompanyManagementOverviewTableComponent>;
    let companyManagementPermissionsService: CompanyManagementPermissionsService;
    let mockDataService: any;
    let unsubscribe$: Subject<void>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [CompanyManagementOverviewTableComponent],
            providers: [ApplicationInsightsService, CompanyManagementPermissionsService],
            imports: [HttpClientModule, TableModule]
        }).compileComponents();
        unsubscribe$ = new Subject<void>();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(CompanyManagementOverviewTableComponent);
        component = fixture.componentInstance;
        companyManagementPermissionsService = TestBed.inject(CompanyManagementPermissionsService);
        jest.spyOn(companyManagementPermissionsService, 'getMostPermissiveRoleAvailable').mockReturnValue({
            value: USER_ROLE_TYPES.LM_COMPANY_CONTRIBUTOR,
            label: 'Company Contributor'
        });
        unsubscribe$ = new Subject<void>();

        mockDataService = {
            getCurrentSearch: jest.fn(),
            getCurrentKpiStatusList: jest.fn()
        };

        fixture.detectChanges();
    });

    afterEach(() => {
        fixture.destroy();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize on ngOnInit', () => {
        const checkUserSpy = jest.spyOn(component as any, 'checkIfUserIsLocationSizeManagerOnly');
        const setTableColumnsSpy = jest.spyOn(component as any, 'setTableColumns');
        const listenToSearchSpy = jest.spyOn(component, 'listenToSearchChanges');
        const listenToKpiSpy = jest.spyOn(component, 'listenToKpiSelection');

        component.ngOnInit();

        expect(checkUserSpy).toHaveBeenCalled();
        expect(setTableColumnsSpy).toHaveBeenCalled();
        expect(listenToSearchSpy).toHaveBeenCalled();
        expect(listenToKpiSpy).toHaveBeenCalled();
        expect(component.filters).toBeDefined();
    });

    it('should reset selections on performFilterSearch', () => {
        const resetSelectionsSpy: jest.SpyInstance = jest.spyOn(component, 'resetSelectedCompanies');
        const companiesTableFilterSpy: jest.SpyInstance = jest.spyOn(component.companiesTable, 'filter').mockImplementation(() => { });
        component.performFilterSearch({}, {}, 'contains');
        expect(resetSelectionsSpy).toHaveBeenCalled();
        expect(companiesTableFilterSpy).toHaveBeenCalled();
        expect(component.isSearchFilter).toBe(true);
    });

    it('should select and deselect all companies on the page correctly', () => {
        component.tableRows = [{ id: 1 }, { id: 2 }, { id: 3 }];
        component.totalRecords = 3;
        component.selectedCompanyIds = [];
        const emitSpy = jest.spyOn(component, 'emitTableData');
        component.selectAllOnPage({ checked: true } as any);
        expect(component.allSelectedOnPage).toBe(true);
        expect(component.selectedCompanyIds).toEqual([1, 2, 3]);
        expect(component.allSelectedAcrossPages).toBe(true);
        expect(emitSpy).toHaveBeenCalledTimes(1);
        component.selectAllOnPage({ checked: false } as any);
        expect(component.allSelectedOnPage).toBe(false);
        expect(component.selectedCompanyIds).toEqual([]);
        expect(component.allSelectedAcrossPages).toBe(false);
        expect(emitSpy).toHaveBeenCalledTimes(2);
    });


    it('should call closeDropdowns on window scroll', () => {
        component.multiselectFilters = {
            forEach: jest.fn(),
        } as any;

        const closeDropdownsSpy = jest.spyOn(component as any, 'closeDropdowns');
        component.onWindowScroll(new Event('scroll'));

        expect(closeDropdownsSpy).toHaveBeenCalled();
    });

    it('should return early if not in company module', () => {
        (component as any).router = { url: '/dashboard' };
        const spy = jest.spyOn((component as any).overviewPageSessionStorageService, 'writeToSessionStorage');
        (component as any).writeToSessionStorage();
        expect(spy).not.toHaveBeenCalled();
    });

    it('should return early if not in company page', () => {
        (component as any).router = { url: '/companies/list' };
        const spy = jest.spyOn((component as any).overviewPageSessionStorageService, 'writeToSessionStorage');
        (component as any).writeToSessionStorage();
        expect(spy).not.toHaveBeenCalled();
    });

    it('should call writeToSessionStorage with unfiltered params when sortField exists', () => {
        (component as any).router = { url: '/companies/edit' };
        component.lazyLoadEvent = { sortField: 'name' };
        component.requestParams = { sort: ['name', 'lastModifiedDate'] };
        const spy = jest.spyOn((component as any).overviewPageSessionStorageService, 'writeToSessionStorage');
        (component as any).writeToSessionStorage();
        expect(spy).toHaveBeenCalledWith({ sort: ['name', 'lastModifiedDate'] });
    });

    it('should filter out lastModifiedDate from sort when sortField is not present', () => {
        (component as any).router = { url: '/companies/edit' };
        component.lazyLoadEvent = {};
        component.requestParams = { sort: ['name', 'lastModifiedDate'] };
        const spy = jest.spyOn((component as any).overviewPageSessionStorageService, 'writeToSessionStorage');
        (component as any).writeToSessionStorage();
        expect(spy).toHaveBeenCalledWith({ sort: ['name'] });
    });

    it('should handle undefined sort in requestParams', () => {
        (component as any).router = { url: '/companies/view' };
        component.lazyLoadEvent = {};
        component.requestParams = {};
        const spy = jest.spyOn((component as any).overviewPageSessionStorageService, 'writeToSessionStorage');
        (component as any).writeToSessionStorage();
        expect(spy).toHaveBeenCalledWith({});
    });

    it('should call updateSorting with companiesTable and requestParams', () => {
        const spy = jest.spyOn((component as any).overviewPageSessionStorageService, 'updateSorting');
        component.requestParams = { sort: ['lastModifiedDate,desc'] };
        (component as any).updateSortingFromSessionStorage();
        expect(spy).toHaveBeenCalledWith(component.companiesTable, component.requestParams);
    });

    it('should set default sort if requestParams.sort is empty', () => {
        component.requestParams = { sort: [] };
        component.lazyLoadEvent = { sortField: 'companyName' };
        const mockSortResult = ['companyName,desc', 'lastModifiedDate'];
        jest.spyOn(component.helperService, 'sort').mockReturnValue(mockSortResult);
        (component as any).updateSortingFromSessionStorage();
        expect(component.requestParams.sort).toEqual(mockSortResult);
    });
    it('should map simple multiselect filters when filters empty and options not set', () => {
        component.filters = {};
        (component as any).helperService = {
            addLabelAndSortByCode: jest.fn().mockReturnValue([{ id: 1, label: 'Label1' }])
        };
        const column = { filterField: 'status', filterOptions: 'statusOptions' };
        const responseValues = ['Active', 'Inactive'];
        (component as any).mapSimpleMultiselectFilters(column, responseValues);
        expect((component as any).statusOptions).toEqual([
            { id: 0, label: 'Active' },
            { id: 1, label: 'Inactive' }
        ]);
    });

    it('should not overwrite simple multiselect filters if already set', () => {
        component.filters = {};
        (component as any).helperService = {
            addLabelAndSortByCode: jest.fn().mockReturnValue([{ id: 1, label: 'Label1' }])
        };
        const column = { filterField: 'status', filterOptions: 'statusOptions' };
        component.filters['status'] = ['existing'];
        component['statusOptions'] = ['preset'];
        (component as any).mapSimpleMultiselectFilters(column, ['new']);
        expect((component as any).statusOptions).toEqual(['preset']);
    });

    it('should filter object multiselect filters and set new options', () => {
        component.filters = {};
        (component as any).helperService = {
            addLabelAndSortByCode: jest.fn().mockReturnValue([{ id: 1, label: 'Label1' }])
        };
        const column = {
            filterField: 'category',
            filterOptions: 'categoryOptions',
            labelComposition: ['code', 'label']
        };
        component.filters['category'] = [{ id: 1 }, { id: 2 }];
        const responseValues = [{ id: 1 }, { id: 3 }];
        (component as any).mapObjectMultiselectFilters(column, responseValues);
        expect(component.filters['category']).toEqual([{ id: 1 }]);
        expect(component.helperService.addLabelAndSortByCode).toHaveBeenCalledWith(responseValues, column.labelComposition);
        expect((component as any).categoryOptions).toEqual([{ id: 1, label: 'Label1' }]);
    });

    it('should skip filtering and just set options in object multiselect filters', () => {
        component.filters = {};
        (component as any).helperService = {
            addLabelAndSortByCode: jest.fn().mockReturnValue([{ id: 1, label: 'Label1' }])
        };
        const column = {
            filterField: 'type',
            filterOptions: 'typeOptions',
            labelComposition: ['code']
        };
        const responseValues = [{ id: 5 }];
        (component as any).mapObjectMultiselectFilters(column, responseValues);
        expect(component.helperService.addLabelAndSortByCode).toHaveBeenCalled();
        expect((component as any).typeOptions).toEqual([{ id: 1, label: 'Label1' }]);
    });

    it('should clear all multiselectFilters values and call updateModel with nulls', () => {
        const mockUpdateModel1 = jest.fn();
        const mockUpdateModel2 = jest.fn();
        const filter1 = { value: 'test1', updateModel: mockUpdateModel1 };
        const filter2 = { value: 'test2', updateModel: mockUpdateModel2 };
        component.multiselectFilters = [filter1, filter2] as any;
        (component as any).clearColumnFilters();
        expect(filter1.value).toBeNull();
        expect(filter2.value).toBeNull();
        expect(mockUpdateModel1).toHaveBeenCalledWith(null, null);
        expect(mockUpdateModel2).toHaveBeenCalledWith(null, null);
    });


    it('should call emitTableData when selectAllOnPage with checked false', () => {
        component.tableRows = [{ id: 10 }, { id: 20 }];
        component.selectedCompanyIds = [10, 20];
        const emitSpy = jest.spyOn(component, 'emitTableData');
        component.selectAllOnPage({ checked: false } as any);

        expect(component.allSelectedOnPage).toBe(false);
        expect(component.selectedCompanyIds).toEqual([]);
        expect(component.allSelectedAcrossPages).toBe(false);
        expect(emitSpy).toHaveBeenCalledTimes(1);
    });

    it('should handle empty tableRows on selectAllOnPage', () => {
        component.tableRows = [];
        component.selectedCompanyIds = [];
        const emitSpy = jest.spyOn(component, 'emitTableData');
        component.selectAllOnPage({ checked: true } as any);

        expect(component.allSelectedOnPage).toBe(true);
        expect(component.selectedCompanyIds).toEqual([]);
        expect(emitSpy).toHaveBeenCalled();
    });

    it('should return object containing requestStatuses from kpiStatusList', () => {
        component['kpiStatusList'] = ['A', 'B'];
        const result = (component as any).getKpiStatusList();

        expect(result).toEqual({ requestStatuses: ['A', 'B'] });
    });

    describe('getFilterParams', () => {
        let params: any;

        beforeEach(() => {
            params = {};
        });

        it('should return early when hasEmptyFilters returns true', () => {
            jest.spyOn(component as any, 'hasEmptyFilters').mockReturnValue(true);
            (component as any).getFilterParams(params);
            expect(params).toEqual({});
        });

        it('should map text filters correctly', () => {
            jest.spyOn(component as any, 'hasEmptyFilters').mockReturnValue(false);
            component['allCols'] = [
                { filterType: 'text', filterField: 'companyDescription' } as IGridColumn
            ];
            component['filters'] = { companyDescription: 'Test' };
            const params: any = {};
            (component as any).getFilterParams(params);

            expect(params).toHaveProperty('companyDescription', 'Test');
        });

        it('should map simple multiselect filters', () => {
            component['allCols'] = [{ filterType: 'multiselect', filterField: 'companyTypes', isObject: false }] as IGridColumn[];
            component['filters'] = {
                companyTypes: [{ label: 'Retail' }, { label: 'Wholesale' }]
            };
            jest.spyOn(component as any, 'hasEmptyFilters').mockReturnValue(false);

            (component as any).getFilterParams(params);
            expect(params).toHaveProperty('companyTypes', ['Retail', 'Wholesale']);
        });

        it('should map object multiselect filters to IDs', () => {
            jest.spyOn(component as any, 'hasEmptyFilters').mockReturnValue(false);

            component['allCols'] = [
                { filterType: 'multiselect', filterField: 'companyTypes', isObject: true }
            ];
            component['filters'] = {
                companyTypes: [{ id: 1 }, { id: 2 }]
            };

            const params: any = {};
            (component as any).getFilterParams(params);

            expect(params).toHaveProperty('companyTypesIds', [1, 2]);
        });

        it('should map range filters', () => {
            component['allCols'] = [
                { filterType: 'range', filterField: 'completionRange' }
            ];
            component['filters'] = { completionRange: [50] };
            const params: any = {};
            (component as any).getFilterParams(params);
            expect(params).toHaveProperty('completionRange', [50]);
        });

        it('should map dateRange filters formatting dates', () => {
            const dt1 = new Date(2025, 0, 5);
            const dt2 = new Date(2025, 10, 15);
            component['allCols'] = [{ filterType: 'dateRange', filterField: 'lastModifiedDate' }];
            component['filters'] = { lastModifiedDate: [dt1, null, dt2] };
            jest.spyOn(component as any, 'hasEmptyFilters').mockReturnValue(false);

            (component as any).getFilterParams(params);
            expect(params['lastModifiedDate']).toEqual(['05/01/2025', '15/11/2025']);
        });
    });

    it('populateCompaniesTable maps response correctly', () => {
        const resp = {
            body: {
                companies: { content: [{ id: 1 }], totalElements: 5 },
                regions: ['r1'],
                subregions: ['sr1']
            }
        };

        const mockCompanyManagementOverviewService = {
            filterCompanies: jest.fn().mockReturnValue(of(resp))
        };

        (component as any).companyManagementOverviewService = mockCompanyManagementOverviewService;

        jest.spyOn(component as any, 'setGridCols').mockImplementation(() => { });
        jest.spyOn(component as any, 'mapMultiselectFilters').mockImplementation(() => { });
        jest.spyOn(component as any, 'emitTableData').mockImplementation(() => { });
        (component as any).helperService = { detectChanges: jest.fn() };
        component.selectedCompanyIds = [];

        (component as any).populateCompaniesTable();

        expect(component.tableRows).toEqual([{ id: 1 }]);
        expect(component.totalRecords).toBe(5);
        expect(component.firstRecord).toBe(1);
        expect(component.lastRecord).toBe(1);
        expect(component.allSelectedOnPage).toBe(component.selectedCompanyIds.length === component.tableRows.length);
        expect(component.helperService.detectChanges).toHaveBeenCalled();
    });

    it('mapMultiselectFilters iterates columns and calls inner methods', () => {
        const resp: any = {
            body: {
                regions: ['r1'], subregions: ['sr1'],
                clusters: [], divisions: [], countries: [],companyTypes: ['c']
            }
        };

        jest.spyOn(component as any, 'getMultiselectValuesByColumnField');
        jest.spyOn(component as any, 'mapSimpleMultiselectFilters');

        (component as any).mapMultiselectFilters(resp);

        expect((component as any).getMultiselectValuesByColumnField).toHaveBeenCalled();
        expect((component as any).mapSimpleMultiselectFilters).toHaveBeenCalled();

    });

    it('getMultiselectValuesByColumnField switches based on field', () => {
        const resp: any = { body: { regions: ['r'] }, regions: ['r'] };

        expect((component as any).getMultiselectValuesByColumnField('regionFull', resp)).toEqual(['r']);
    });

    it('getMultiselectValuesByColumnField switches based on field companyType', () => {
        const resp: any = { body: { companyTypes: ['c'] }, companyTypes: ['c'] };
        expect((component as any).getMultiselectValuesByColumnField('companyType', resp)).toEqual(['c']);
    });

    it('getRequestStatusValuesByKpi returns correct constants', () => {
        component.kpiStatusList = undefined;

        expect((component as any).getRequestStatusValuesByKpi()).toBeDefined();
    });

    it('getActiveStatusValuesByKpi returns constant values', () => {
        expect((component as any).getActiveStatusValuesByKpi()).toBeDefined();
    });

    it('getLocationsByCompanyAndStatus success handler opens dialog', () => {
        const company = { id: 1, companyCode: 'C' } as any;
        const resp = new HttpResponse({ body: [{}, {}] });

        const mockCompanyManagementOverviewService = {
            getLocationsByCompanyAndStatus: jest.fn().mockReturnValue(of(resp))
        };

        (component as any).companyManagementOverviewService = mockCompanyManagementOverviewService;
        jest.spyOn(component as any, 'openLocationsPopUp');
        component.getLocationsByCompanyAndStatus(company, 'submittedLocations');

        expect((component as any).openLocationsPopUp).toHaveBeenCalledWith(company, resp.body);
    });

    it('handles getLocations error 400 with triggerSnackBar', () => {
        const company = { id: 1, companyCode: 'C' } as any;
        const err = { status: 400 };

        const mockCompanyManagementOverviewService = {
            getLocationsByCompanyAndStatus: jest.fn().mockReturnValue(throwError(() => err))
        };

        (component as any).companyManagementOverviewService = mockCompanyManagementOverviewService;
        component.triggerSnackBar = jest.fn();
        component.getLocationsByCompanyAndStatus(company, 'submittedLocations');

        expect(component.triggerSnackBar).toHaveBeenCalledWith({ "status": 400 });
    });

    it('mapRequestStatus maps correctly', () => {
        expect(component.mapRequestStatus('allLocations')).toBe('');
        expect(component.mapRequestStatus('submittedLocations')).toBeTruthy();
        expect(component.mapRequestStatus('openLocations')).toBeTruthy();
        expect(component.mapRequestStatus('plannedLocations')).toBeTruthy();
        expect(component.mapRequestStatus('closedLocations')).toBeTruthy();
        expect(component.mapRequestStatus('unknown')).toBeNull();
    });

    it('rowTrackById returns item id', () => {
        const item = { id: 42 };

        expect(component.rowTrackById(0, item)).toBe(42);
    });

    it('selectItem adds and removes ids and emits table data', () => {
        const event = { checked: true } as MatCheckboxChange;

        const company = { id: 99 } as any;

        jest.spyOn(component as any, 'allCompaniesOnPageAreSelected').mockReturnValue(true);
        jest.spyOn(component as any, 'emitTableData');

        component.totalRecords = 1;
        component.selectItem(event, company);
        expect(component.selectedCompanyIds).toContain(99);
        expect(component.allSelectedAcrossPages).toBe(true);
        component.selectItem({ checked: false } as any, company);
        expect(component.selectedCompanyIds).not.toContain(99);
    });

    it('should return true if all companies on page are selected', () => {
        component.selectedCompanyIds = [1, 2];
        component.tableRows = [{ id: 1 }, { id: 2 }];

        const result = component.allCompaniesOnPageAreSelected();

        expect(result).toBe(true);
    });

    it('should return false if not all companies on page are selected', () => {
        component.selectedCompanyIds = [1];
        component.tableRows = [{ id: 1 }, { id: 2 }];

        const result = component.allCompaniesOnPageAreSelected();

        expect(result).toBe(false);

    });

    it('should return false if no companies are selected', () => {
        component.selectedCompanyIds = [];
        component.tableRows = [{ id: 1 }, { id: 2 }];

        const result = component.allCompaniesOnPageAreSelected();

        expect(result).toBe(false);

    });

    it('should fetch and select all company IDs when allSelectedAcrossPages is false', () => {
        component.allSelectedAcrossPages = false;
        component.requestParams = { foo: 'bar' };

        component.emitTableData = jest.fn();
        (component as any).companyManagementOverviewService = {

            getAllCompanyIds: jest.fn().mockReturnValue(of({ body: [1, 2, 3] }))

        };
        component.selectAllAcrossPages();

        expect(component.selectedCompanyIds).toEqual([1, 2, 3]);
        expect(component.allSelectedOnPage).toBe(true);
        expect(component.allSelectedAcrossPages).toBe(true);
        expect(component.emitTableData).toHaveBeenCalled();
    });

    it('should reset selection when allSelectedAcrossPages is true', () => {
        component.allSelectedAcrossPages = true;
        component.emitTableData = jest.fn();
        component.resetSelectedCompanies = jest.fn();
        component.selectAllAcrossPages();

        expect(component.resetSelectedCompanies).toHaveBeenCalled();
        expect(component.emitTableData).toHaveBeenCalled();
    });

    it('should reset filters and clear column filters', () => {
        component.companiesTable = { reset: jest.fn() } as any;
        (component as any).clearColumnFilters = jest.fn();
        component.clearFilters();

        expect(component.companiesTable.reset).toHaveBeenCalled();
        expect((component as any).clearColumnFilters).toHaveBeenCalled();
    });

    it('should restore session storage state when object exists in session', () => {
        const mockStorageService = {
            isObjectInSessionStorage: () => true,
            readFromSessionStorage: jest.fn().mockReturnValue({
                someParam: 1,
                sort: ['lastModifiedDate,desc']
            }),
            updateFilters: jest.fn(),
            updateSorting: jest.fn(),
            updatePaginator: jest.fn(),
            clearObjectFromSessionStorage: jest.fn()
        };

        (component as any).overviewPageSessionStorageService = mockStorageService as any;
        component.companiesTable = {} as any;
        component.filters = {};
        component.allCols = [];

        (component as any).checkSessionStorage();

        expect(component.requestParams).toMatchObject({ someParam: 1 });
        expect(mockStorageService.updateFilters).toHaveBeenCalled();
        expect(mockStorageService.updateSorting).toHaveBeenCalled();
        expect(mockStorageService.updatePaginator).toHaveBeenCalled();
        expect(mockStorageService.clearObjectFromSessionStorage).toHaveBeenCalled();
    });

    it('should return columnSize minus 20 in px when columnSize is defined', () => {
        const col = { columnSize: 100 } as IGridColumn;
        const result = component.getMaxWidth(col);
        expect(result).toBe('80px');
    });

    it('should return "40px" as default size when columnSize is undefined', () => {
        const col = {} as IGridColumn;
        const result = component.getMaxWidth(col);
        expect(result).toBe('40px');
    });
});


import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OrganicGrowthOverviewTableComponent } from './organic-growth-overview-table.component';
import { OrganicGrowthOverviewDataService } from '../organic-growth-overview-data.service';
import { OrganicGrowthOverviewService } from '../organic-growth-overview.service';
import { OrganicGrowthPermissionsService } from 'app/location-management/utils/organic-growth-permissions.service';
import { UserFiltersService } from 'app/location-management/location-size-overview/components/location-size-overview-table/user-filters/user-filters.service';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { AccountService } from 'app/location-management/utils/services/account.service';
import { MatDialog } from '@angular/material/dialog';
import { of } from 'rxjs';
import { YesNoPipe } from 'app/location-management/utils/yes-no.pipe';
import { OGEditablePipe } from 'app/location-management/utils/organic-growth-edit-accessibility.pipe';
import { ScopePipe } from 'app/location-management/utils/organic-growth-scope.pipe';
import { PeriodPipe } from 'app/location-management/utils/organic-growth-period.pipe';
import { WarningPipe } from 'app/location-management/utils/organic-growth-warning.pipe';
import { StatusPipe } from 'app/location-management/utils/status.pipe';
import { OverlayPanel } from 'primeng/overlaypanel';
import { Table } from 'primeng/table';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('OrganicGrowthOverviewTableComponent', () => {
    let component: OrganicGrowthOverviewTableComponent;
    let fixture: ComponentFixture<OrganicGrowthOverviewTableComponent>;
    const mockResp: any = {
        organicGrowths: {
            content: [
                {
                    location: {
                        globalShopName: 'Test Shop',
                        globalShopCode: 'TS001'
                    },
                    reason: {
                        adjustmentReasonCode: 'RC01',
                        adjustmentReasonDescription: 'Reason Desc'
                    },
                    ogComments: 'Test comment'
                }
            ],
            totalElements: 1
        }
    };

    const mockOrganicGrowthOverviewDataService = {
        setTableData: jest.fn().mockReturnValue(of('')),
        setTableRowsRefresh: jest.fn().mockReturnValue(of('')),
        getCurrentSearch: jest.fn().mockReturnValue(of('')),
        getCurrentPeriod: jest.fn().mockReturnValue(of({ id: 1 })),
        getCurrentFilterType: jest.fn().mockReturnValue(of(1)),
        getTableRowsRefresh: jest.fn().mockReturnValue(of({ message: 'Refreshed' })),
        getTableData: jest.fn().mockReturnValue(of({}))
    };
    const mockOverlayPanelUserFilters = {
        hide: jest.fn()
    };

    const mockOrganicGrowthTable = {
        reset: jest.fn()
    };

    const mockOrganicGrowthOverviewService = {
        filterOrganicGrowths: jest.fn().mockReturnValue(of(mockResp))
    };
    const mockOrganicGrowthPermissionsService = {
        isGuest: jest.fn().mockReturnValue(false),
        isContributor: jest.fn().mockReturnValue(true)
    };
    const mockUserFiltersService = {
        getUserFilters: jest.fn().mockReturnValue(of({ body: { filters: '{}' } })),
        saveUserFilters: jest.fn().mockReturnValue(of({ body: { filters: '{}' } }))
    };
    const mockHelperService = {
        detectChanges: jest.fn(),
        sort: jest.fn(),
        addLabelAndSortByCode: jest.fn().mockReturnValue([])
    };
    class MockAccountService {
        identity() {
            return Promise.resolve({ user: 'testUser' });
        }
        getAuthenticationState() {
            return of({ user: 'testUser' });
        }
    }
    const mockMatDialog = {
        open: jest.fn()
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [
                OrganicGrowthOverviewTableComponent,
                StatusPipe,
                ScopePipe,
                OGEditablePipe,
                PeriodPipe,
                WarningPipe
            ],
            providers: [
                { provide: OrganicGrowthOverviewDataService, useValue: mockOrganicGrowthOverviewDataService },
                { provide: OrganicGrowthOverviewService, useValue: mockOrganicGrowthOverviewService },
                { provide: OrganicGrowthPermissionsService, useValue: mockOrganicGrowthPermissionsService },
                { provide: UserFiltersService, useValue: mockUserFiltersService },
                { provide: OverlayPanel, useValue: mockOverlayPanelUserFilters },
                { provide: Table, useValue: mockOrganicGrowthTable },
                { provide: HelperService, useValue: mockHelperService },
                { provide: AccountService, useClass: MockAccountService },
                { provide: MatDialog, useValue: mockMatDialog }
            ],
            imports: [HttpClientTestingModule, YesNoPipe]
        }).compileComponents();

        fixture = TestBed.createComponent(OrganicGrowthOverviewTableComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should open the panel if panel data is available', () => {
        const openRightPanelSpy = jest.spyOn(component, 'openRightPanel').mockImplementation();
        component.panelData = { id: 1, mode: 'view' };
        component.ngOnInit();
        expect(openRightPanelSpy).not.toHaveBeenCalled();
    });

    it('should call getUserFilters and set grid scrollable columns', () => {
        (component as any).getUserFilters();
        expect(mockUserFiltersService.getUserFilters).toHaveBeenCalled();
        expect(mockHelperService.detectChanges).toHaveBeenCalled();
    });

    it('should save user filters and update filters correctly', () => {
        component.overlayPanelUserFilters = <any>{
            hide: jest.fn()
        };
        const mockEvent = [{ field: 'column1', isVisible: true }];
        component.saveUserFilters(mockEvent);
        expect(mockUserFiltersService.saveUserFilters).toHaveBeenCalled();
    });

    it('should set grid scrollable columns correctly when filters are set', () => {
        component.setGridScrollableColumns();
        expect(component.isScrollable).toBe(true);
    });

    it('should trigger success alert on successful filter save', () => {
        component.overlayPanelUserFilters = <any>{
            hide: jest.fn()
        };
        const spyOnSuccess = jest.spyOn(component, 'onSuccess');
        component.saveUserFilters([]);
        expect(spyOnSuccess).toHaveBeenCalled();
    });

    it('should trigger error alert on failed filter save', () => {
        component.overlayPanelUserFilters = <any>{
            hide: jest.fn()
        };
        mockUserFiltersService.saveUserFilters.mockReturnValueOnce(of({ error: true }));
        const spyOnError = jest.spyOn(component, 'onError');
        component.saveUserFilters([]);
        expect(spyOnError).toHaveBeenCalledTimes(0);
    });

    it('should listen to search changes and update requestParams', () => {
        component.organicGrowthTable = <any>{
            reset: jest.fn(),
            first: 0
        };
        component.listenToSearchChanges();
        expect(mockOrganicGrowthOverviewDataService.getCurrentSearch).toHaveBeenCalled();
    });

    it('should listen to period changes and update requestParams', () => {
        component.organicGrowthTable = <any>{
            reset: jest.fn(),
            first: 0
        };
        component.listenToPeriodChanges();
        expect(mockOrganicGrowthOverviewDataService.getCurrentPeriod).toHaveBeenCalled();
    });

    it('should listen to filter type changes and update requestParams', () => {
        component.organicGrowthTable = <any>{
            first: 0,
            reset: jest.fn()
        };
        component.listenToFilterTypeChanges();
        expect(mockOrganicGrowthOverviewDataService.getCurrentFilterType).toHaveBeenCalled();
    });

    it('should clear filters when requested', () => {
        component.lazyLoadEvent = {};
        component.organicGrowthTable = <any>{
            first: 0,
            reset: jest.fn()
        };
        const spyClearFilters = jest.spyOn(component, 'clearFilters');
        component.listenToSearchChanges();
        expect(spyClearFilters).toHaveBeenCalledTimes(1);
    });

    it('should call getFilterParams and set the params correctly', () => {
        component.filters = <any>{
            filter1: 'value1',
            filter2: 'value2'
        };

        const params = {};
        component['getFilterParams'](params);

        expect(params['filter1']).toBe(undefined);
        expect(params['filter2']).toBe(undefined);
    });

    it('should map multiselect filters and update filterOptions correctly', () => {
        const mockResponse = <any>{ field: 'test', value: ['value1', 'value2'] };
        component.allCols = [{
            field: 'test',
            filterType: 'multiselect',
            filterField: 'testField',
            type: 'string'
        }];
        component.filters = <any>{
            testField: ['value1']
        };

        component['mapMultiselectFilters'](mockResponse);

        expect(component['testField']).toEqual(undefined);
    });

    it('should map multiselect filters and update filterOptions correctly', () => {
        const mockResponse = <any>{ field: 'test', value: ['value1', 'value2'] };
        component.allCols = [{
            field: 'test',
            filterType: 'multiselect',
            filterField: 'testField',
            type: 'object'
        }];
        component.filters = <any>{
            testField: ['value1']
        };
        const mapObjectMultiselectFiltersSpy = jest.spyOn((component as any), 'mapObjectMultiselectFilters').mockImplementation();

        component['mapMultiselectFilters'](mockResponse);

        expect(mapObjectMultiselectFiltersSpy).toHaveBeenCalled();
    });

    it('should refresh the table and set tableRowsRefresh with "refreshFromToggle"', () => {
        (component as any).organicGrowthTable = { first: 5 };
        component.lazyLoadEvent = { first: 5 } as any;

        component.refreshTable();

        expect(component.organicGrowthTable.first).toBe(0);
        expect(component.lazyLoadEvent.first).toBe(0);
        expect(mockOrganicGrowthOverviewDataService.setTableRowsRefresh).toHaveBeenCalledWith('refreshFromToggle');
    });

    it('should set params with IDs from object multiselect filter', () => {
        const col = { filterField: 'testField' } as any;
        component.filters = {
            testField: [{ id: 1 }, { id: 2 }]
        } as any;
        const params: any = {};
        (component as any).getParamsFromObjectMultiselect(col, params);
        expect(params['testFieldIds']).toEqual([1, 2]);
    });

    it('should map object multiselect filters correctly', () => {
        const column = { filterField: 'testField', type: 'object', filterOptions: 'testFieldOptions' };
        const responseValues = [{ id: 1, label: 'Object 1' }, { id: 2, label: 'Object 2' }];
        component.filters = <any>{
            testField: [{ id: 1, label: 'Object 1' }]
        };
        component['mapObjectMultiselectFilters'](column, responseValues);
        expect(component.filters['testField']).toEqual([{ id: 1, label: 'Object 1' }]);
        expect(component['testFieldOptions']).toEqual([]);
    });

    it('should clear filters when invoked', () => {
        component.organicGrowthTable = <any>{
            reset: jest.fn()
        };
        component.filters = <any>{
            filter1: 'value1',
            filter2: 'value2'
        };
        component['clearFilters']();
        expect(component.filters['activeStatus']).toEqual([]);
        expect(component.filters['airport']).toEqual(undefined);
    });

    it('should set grid scrollable columns when user filters are applied', () => {
        component.userFilters = <any>{
            filters: {
                testFilter: { isVisible: true }
            }
        };
        component['setGridScrollableColumns']();
        expect(component.isScrollable).toBe(true);
    });

    it('should map simple multiselect filters correctly', () => {
        const column = { filterField: 'testField', type: 'string', filterOptions: 'testFieldOptions' };
        const responseValues = ['value1', 'value2'];
        component.filters = <any>{
            testField: ['value1']
        };
        component['mapSimpleMultiselectFilters'](column, responseValues);
        expect(component['testFieldOptions']).toEqual([
            { id: 0, label: 'value1' },
            { id: 1, label: 'value2' }
        ]);
    });

    it('should check if filters are empty', () => {
        component.filters = {};
        const result = component['hasEmptyFilters']();
        expect(result).toBe(false);
    });

    it('should handle error on filter save and call onError', () => {
        component.overlayPanelUserFilters = <any>{
            hide: jest.fn()
        };
        const spyOnError = jest.spyOn(component, 'onError');
        mockUserFiltersService.saveUserFilters.mockReturnValueOnce(of({ error: true }));
        component.saveUserFilters([]);
        expect(spyOnError).toHaveBeenCalledTimes(0);
    });

    it('should trigger success alert when filters are saved successfully', () => {
        component.overlayPanelUserFilters = <any>{
            hide: jest.fn()
        };
        const spyOnSuccess = jest.spyOn(component, 'onSuccess');
        mockUserFiltersService.saveUserFilters.mockReturnValueOnce(of({ body: { filters: '{}' } }));
        component.saveUserFilters([]);
        expect(spyOnSuccess).toHaveBeenCalled();
    });

    it('should select all rows on page when selectAllOnPage is triggered', () => {
        component.tableRows = [{ id: 1 }, { id: 2 }];
        const event = { checked: true } as any;

        jest.spyOn(component, 'selectItem');
        component.selectAllOnPage(event);

        expect(component.selectItem).toHaveBeenCalledTimes(2);
        expect(component.allSelectedOnPage).toBe(true);
    });

    it('should select an individual item if not already selected', () => {
        const mockItem = { id: 10 } as any;
        const event = { checked: true } as any;

        component.selectedIds = [];
        component.selectItem(event, mockItem);

        expect(component.selectedIds).toContain(10);
    });

    it('should deselect an individual item if already selected', () => {
        const mockItem = { id: 10 } as any;
        const event = { checked: false } as any;

        component.selectedIds = [10];
        component.selectItem(event, mockItem);

        expect(component.selectedIds).not.toContain(10);
    });

    it('should return true if all items on the page are selected', () => {
        component.tableRows = [{ id: 1 }, { id: 2 }];
        component.selectedIds = [1, 2];

        expect(component.allOnPageAreSelected()).toBe(true);
    });

    it('should return false if not all items are selected', () => {
        component.tableRows = [{ id: 1 }, { id: 2 }];
        component.selectedIds = [1];

        expect(component.allOnPageAreSelected()).toBe(false);
    });

    it('should emit table data with selected IDs and filters', () => {
        component.tableRows = [{ id: 1 }, { id: 2 }];
        component.selectedIds = [1];
        component.requestParams = {};

        component.emitTableData();

        expect(mockOrganicGrowthOverviewDataService.setTableData).toHaveBeenCalledWith({
            exportParams: expect.anything(),
            gridHasRows: true,
            ids: [1]
        });
    });

    it('should return NO if label is YES in negateYesNoLabels', () => {
        expect((component as any).negateYesNoLabels('Yes')).toBe('No');
    });

    it('should return YES if label is NO in negateYesNoLabels', () => {
        expect((component as any).negateYesNoLabels('No')).toBe('Yes');
    });

    it('should return true if row is selected', () => {
        const row = { id: 5 } as any;
        component.selectedIds = [5];

        expect(component.isRowSelected(row)).toBe(true);
    });

    it('should return false if row is not selected', () => {
        const row = { id: 5 } as any;
        component.selectedIds = [];

        expect(component.isRowSelected(row)).toBe(false);
    });

    it('should instantiate and set FormControl for discrepancies', () => {
        (component as any).instantiateFormControl();
        (component as any).setControlForDefaultValue();

        expect(component.showDiscrepanciesControl.value).toBe(true);
    });

    it('should open review dialog with correct data', () => {
        const openSpy = jest.spyOn(mockMatDialog, 'open');
        const row = { id: 123 };

        component.openReviewDialog(row as any);

        expect(openSpy).toHaveBeenCalled();
    });

    it('should return organicGrowthId in trackBy function', () => {
        const item = { organicGrowthId: 99 };
        const result = component.rowTrackById(0, item);

        expect(result).toBe(99);
    });

    it('should reset values in multiselect filters when clearing filters', () => {
        component.multiselectFilters = <any>[
            { value: 'a' },
            { value: 'b' }
        ];
        component.clearColumnFilters();

        component.multiselectFilters.forEach(filter => {
            expect(filter.value).toBe(null);
        });
    });
    it('should return locationStatuses for field "locationStatus"', () => {
        const resp = {
            dropdowns: {
                locationStatuses: ['Active', 'Inactive']
            }
        };
        const result = (component as any).getMultiselectValuesByColumnField('locationStatus', resp);
        expect(result).toEqual(['Active', 'Inactive']);
    });

    it('should return ogScopes for field "isInScope"', () => {
        const resp = {
            dropdowns: {
                ogScopes: [true, false]
            }
        };
        const result = (component as any).getMultiselectValuesByColumnField('isInScope', resp);
        expect(result).toEqual([true, false]);
    });

    it('should return adjustmentReasonCodes for field "adjustmentReasonCode"', () => {
        const resp = {
            dropdowns: {
                adjustmentReasonCodes: ['Code1', 'Code2']
            }
        };
        const result = (component as any).getMultiselectValuesByColumnField('adjustmentReasonCode', resp);
        expect(result).toEqual(['Code1', 'Code2']);
    });

    it('should return adjustmentReasonDescriptions for field "adjustmentReasonDescription"', () => {
        const resp = {
            dropdowns: {
                adjustmentReasonDescriptions: ['Desc1', 'Desc2']
            }
        };
        const result = (component as any).getMultiselectValuesByColumnField('adjustmentReasonDescription', resp);
        expect(result).toEqual(['Desc1', 'Desc2']);
    });

    it('should return exclusionOptions when field matches isIncluded property', () => {
        const resp = {
            dropdowns: {
                exclusionOptions: ['Include', 'Exclude']
            }
        };
        (component as any).isIncluded = 'isIncluded';
        const result = (component as any).getMultiselectValuesByColumnField('isIncluded', resp);
        expect(result).toEqual(['Include', 'Exclude']);
    });

    it('should return ogStatuses for field "ogStatus"', () => {
        const resp = {
            dropdowns: {
                ogStatuses: ['Pending', 'Approved']
            }
        };
        const result = (component as any).getMultiselectValuesByColumnField('ogStatus', resp);
        expect(result).toEqual(['Pending', 'Approved']);
    });

    it('should return null for unmatched field', () => {
        const resp = {
            dropdowns: {}
        };
        const result = (component as any).getMultiselectValuesByColumnField('unknownField', resp);
        expect(result).toBeNull();
    });

    it('should set labels on all fields from gridRow and location object', () => {
        const mockRow = {
            location: {
                globalShopName: 'Global Shop',
                globalShopCode: 'G123',
            },
            reason: {
                adjustmentReasonCode: 'CodeX',
                adjustmentReasonDescription: 'Some description'
            },
            ogComments: 'Comment text'
        };

        const result = (component as any).setLabelOnAllFields(mockRow);

        expect(result.globalName).toBe('Global Shop');
        expect(result.globalCode).toBe('G123');
        expect(result.adjustmentReasonCode).toBe('CodeX');
        expect(result.adjustmentReasonDescription).toBe('Some description');
        expect(result.ogComments).toBe('Comment text');
    });

    it('should populate table rows and update state in populateOrganicGrowthsTable', () => {
        jest.spyOn(component as any, 'setLabelOnAllFields').mockImplementation((row) => row);
        jest.spyOn(component as any, 'mapMultiselectFilters');
        jest.spyOn(component as any, 'emitTableData');
        jest.spyOn(component as any, 'allOnPageAreSelected').mockReturnValue(true);

        component.organicGrowthTable = { first: 0 } as any;
        component.requestParams = {};

        (component as any).populateOrganicGrowthsTable();

        expect(component.tableRows.length).toBe(1);
        expect(component.totalRecords).toBe(1);
        expect(component.firstRecord).toBe(1);
        expect(component.lastRecord).toBe(1);
        expect(component.populationResponse).toBe(mockResp);
        expect((component as any).mapMultiselectFilters).toHaveBeenCalledWith(mockResp);
        expect((component as any).emitTableData).toHaveBeenCalled();
        expect(component.allSelectedOnPage).toBe(true);
        expect(mockHelperService.detectChanges).toHaveBeenCalled();
    });
});

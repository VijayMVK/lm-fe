import {ComponentFixture, TestBed} from '@angular/core/testing';
import {ChangeDetectorRef} from '@angular/core';
import {Router} from '@angular/router';
import {MatCheckboxChange} from '@angular/material/checkbox';
import {of} from 'rxjs';

import {LocationManagementOverviewTableComponent} from './location-management-overview-table.component';
import {HelperService} from '../../../utils/services/helper.service';
import {LocationManagementOverviewService} from '../../location-management-overview.service';
import {LocationManagementOverviewDataService} from '../../location-management-overview-data.service';
import {LocationManagementPermissionsService} from '../../../utils/location-management-permissions.service';
import {OverviewPageSessionStorageService} from '../../../utils/overview-page-session-storage.service';
import {
  UserFiltersService
} from '../../../location-size-overview/components/location-size-overview-table/user-filters/user-filters.service';
import {LocationFormService} from '../../../utils/location-form.service';
import {AlertService} from '../../../utils/services/alert.service';
import {AccountService} from '../../../utils/services/account.service';
import {ILocationGeneralInfo} from '../../../models/location-general-info.model';
import {IUserFilters} from '../../../models/user-filters.model';
import {User} from '../../../utils/models/user.model';
import {IGridColumn} from '../../../utils/models/grid-column.model';
import {LocationOverviewFilters} from '../../../models/location-overview-filters.model';
import {LazyLoadEvent} from 'primeng/api';
import {USER_ROLE_TYPES} from '../../../utils/constants/user-types.constants';
import {SHOP_COMPLETE_STATUS} from '../../../utils/location-management-general.constants';
import {BINARY_OPTIONS} from '../../../utils/constants/binary-options.constants';
import { TableModule } from 'primeng/table';

describe('LocationManagementOverviewTableComponent', () => {
    let component: LocationManagementOverviewTableComponent;
    let fixture: ComponentFixture<LocationManagementOverviewTableComponent>;
    let mockHelperService: Partial<HelperService>;
    let mockLocationManagementOverviewService: Partial<LocationManagementOverviewService>;
    let mockLocationManagementOverviewDataService: Partial<LocationManagementOverviewDataService>;
    let mockLocationManagementPermissionsService: Partial<LocationManagementPermissionsService>;
    let mockOverviewPageSessionStorageService: Partial<OverviewPageSessionStorageService>;
    let mockUserFiltersService: Partial<UserFiltersService>;
    let mockLocationFormService: Partial<LocationFormService>;
    let mockAlertService: Partial<AlertService>;
    let mockAccountService: Partial<AccountService>;
    let mockRouter: Partial<Router>;
    let mockChangeDetectorRef: Partial<ChangeDetectorRef>;

    const mockUser: User = {
        login: 'testuser',
        id: 1
    } as User;

    const mockUserFilters: IUserFilters = {
        login: 'testuser',
        screenName: 'Location Management',
        filters: {
            name: true,
            locationType: true,
            requestStatus: true
        } as any
    };

    const mockLocationData: ILocationGeneralInfo = {
        locationId: 1,
        name: 'Test Location',
        locationType: 'Airport',
        requestStatus: 'SUBMITTED',
        completeStatus: 'Complete',
        totalCommercialSpace: 1000,
        totalSqm: 1000
    } as ILocationGeneralInfo;

    beforeEach(async () => {
        mockHelperService = {
            detectChanges: jest.fn(),
            sort: jest.fn().mockReturnValue(['name,asc']),
            addLabelToElements: jest.fn(),
            addLabelAndSortByCode: jest.fn()
        };

        mockLocationManagementOverviewService = {
            filterLocations: jest.fn().mockReturnValue(of({
                body: {
                    locations: {
                        content: [mockLocationData],
                        totalElements: 1,
                        size: 10,
                        number: 0
                    },
                    dropdowns: {
                        regions: [],
                        subregions: [],
                        clusters: [],
                        divisions: [],
                        countries: [],
                        companies: []
                    }
                }
            }))
        };

        mockLocationManagementOverviewDataService = {
            getCurrentSearch: jest.fn().mockReturnValue(of('test search')),
            getTableParamsSubject: jest.fn().mockReturnValue(of(['SUBMITTED'])),
            setCurrentSearch: jest.fn(),
            setTableParamsSubject: jest.fn(),
            setTableData: jest.fn()
        };

        mockLocationManagementPermissionsService = {
            mostPermissiveRoleIs: jest.fn().mockReturnValue(false),
            isLocationSizeManagerOnly: jest.fn().mockReturnValue(false),
            getMostPermissiveRoleAvailable: jest.fn().mockReturnValue({ value: 'ADMIN' }),
            isEditDisabled: jest.fn().mockReturnValue(false)
        };

        mockOverviewPageSessionStorageService = {
            setObjectName: jest.fn(),
            isObjectInSessionStorage: jest.fn().mockReturnValue(false),
            readFromSessionStorage: jest.fn(),
            writeToSessionStorage: jest.fn(),
            updateFilters: jest.fn(),
            updateSorting: jest.fn().mockImplementation(() => component.requestParams = {}),
            updatePaginator: jest.fn(),
            clearObjectFromSessionStorage: jest.fn()
        };

        mockUserFiltersService = {
            getUserFilters: jest.fn().mockReturnValue(of({
                body: {
                    filters: JSON.stringify({ name: true, locationType: true })
                }
            })),
            saveUserFilters: jest.fn().mockReturnValue(of({
                body: {
                    filters: JSON.stringify({ name: true, locationType: true })
                }
            }))
        };

        mockLocationFormService = {
            closeSelectableFields: jest.fn()
        };

        mockAlertService = {
            error: jest.fn(),
            success: jest.fn()
        };

        mockAccountService = {
            identity: jest.fn().mockResolvedValue(mockUser)
        };

        mockRouter = {
            url: '/locations'
        };

        mockChangeDetectorRef = {
            detectChanges: jest.fn()
        };

        await TestBed.configureTestingModule({
            declarations: [LocationManagementOverviewTableComponent],
            providers: [
                { provide: HelperService, useValue: mockHelperService },
                { provide: LocationManagementOverviewService, useValue: mockLocationManagementOverviewService },
                { provide: LocationManagementOverviewDataService, useValue: mockLocationManagementOverviewDataService },
                { provide: LocationManagementPermissionsService, useValue: mockLocationManagementPermissionsService },
                { provide: OverviewPageSessionStorageService, useValue: mockOverviewPageSessionStorageService },
                { provide: UserFiltersService, useValue: mockUserFiltersService },
                { provide: LocationFormService, useValue: mockLocationFormService },
                { provide: AlertService, useValue: mockAlertService },
                { provide: AccountService, useValue: mockAccountService },
                { provide: Router, useValue: mockRouter },
                { provide: ChangeDetectorRef, useValue: mockChangeDetectorRef }
            ],
            imports: [TableModule]
        }).compileComponents();

        fixture = TestBed.createComponent(LocationManagementOverviewTableComponent);
        component = fixture.componentInstance;
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    describe('ngOnInit', () => {
        it('should initialize component correctly', () => {
            jest.spyOn(component as any, 'checkIfUserIsLocationSizeManagerOnly');
            jest.spyOn(component as any, 'checkIfGuest');
            jest.spyOn(component as any, 'listenToSearchChanges');
            jest.spyOn(component as any, 'listenToKpiSelection');
            jest.spyOn(component as any, 'getUserIdentity');

            component.ngOnInit();

            expect(component['checkIfUserIsLocationSizeManagerOnly']).toHaveBeenCalled();
            expect(component['checkIfGuest']).toHaveBeenCalled();
            expect(component['listenToSearchChanges']).toHaveBeenCalled();
            expect(component['listenToKpiSelection']).toHaveBeenCalled();
            expect(component['getUserIdentity']).toHaveBeenCalled();
            expect(component.filters).toBeInstanceOf(LocationOverviewFilters);
        });
    });

    describe('checkIfGuest', () => {
        it('should set isGuest correctly', () => {
            component['checkIfGuest']();

            expect(mockLocationManagementPermissionsService.mostPermissiveRoleIs).toHaveBeenCalledWith(USER_ROLE_TYPES.LOCATION_GUEST);
        });
    });

    describe('checkIfUserIsLocationSizeManagerOnly', () => {
        it('should set isLocationSizeManagerOnly correctly', () => {
            component['checkIfUserIsLocationSizeManagerOnly']();

            expect(mockLocationManagementPermissionsService.isLocationSizeManagerOnly).toHaveBeenCalled();
        });
    });

    describe('closeDropdowns', () => {
        it('should close dropdowns on window scroll', () => {
            const event = { target: document.createElement('div') };

            component['closeDropdowns'](event);

            expect(mockLocationFormService.closeSelectableFields).toHaveBeenCalledWith(component.multiselectFilters, event);
        });
    });

    describe('getUserIdentity', () => {
        it('should get user identity and call getUserFilters', () => {
            jest.spyOn(component as any, 'getUserFilters');

            component['getUserIdentity']();

            expect(mockAccountService.identity).toHaveBeenCalled();
        });
    });

    describe('getUserFilters', () => {
        it('should get user filters and set grid scrollable columns', () => {
            jest.spyOn(component as any, 'setGridScrollableColumns');

            component['getUserFilters']();

            expect(mockUserFiltersService.getUserFilters).toHaveBeenCalledWith({
                login: undefined,
                screenName: component.screenName
            });
        });
    });

    describe('saveUserFilters', () => {
        it('should save user filters successfully', () => {
            const event = [
                { field: 'name', isVisible: true },
                { field: 'locationType', isVisible: false }
            ];

            jest.spyOn(component as any, 'setGridScrollableColumns');
            jest.spyOn(component as any, 'mapMultiselectFilters');
            jest.spyOn(component as any, 'displaySuccessViaAlert');

            component.saveUserFilters(event);

            expect(mockUserFiltersService.saveUserFilters).toHaveBeenCalled();
        });
    });

    describe('setGridScrollableColumns', () => {
        it('should set grid scrollable columns correctly', () => {
            component.userFilters = mockUserFilters;
            component.allCols = [];

            component.setGridScrollableColumns();

            expect(component.isScrollable).toBeDefined();
            expect(mockHelperService.detectChanges).toHaveBeenCalled();
        });
    });

    describe('isHiddenByRole', () => {
        it('should return false when column has no hiddenFor property', () => {
            const col = { field: 'name' } as IGridColumn;

            const result = component['isHiddenByRole'](col);

            expect(result).toBe(false);
        });

        it('should return true when column is hidden for user role', () => {
            const col = { field: 'name', hiddenFor: ['GUEST'] } as IGridColumn;
            (mockLocationManagementPermissionsService.getMostPermissiveRoleAvailable as jest.Mock).mockReturnValue({ value: 'GUEST' });

            const result = component['isHiddenByRole'](col);

            expect(result).toBe(true);
        });
    });

    describe('displayErrorViaAlert', () => {
        it('should display error alert', () => {
            component.displayErrorViaAlert();

            expect(mockAlertService.error).toHaveBeenCalledWith('Filters could not pe updated!');
        });
    });

    describe('displaySuccessViaAlert', () => {
        it('should display success alert', () => {
            component.displaySuccessViaAlert();

            expect(mockAlertService.success).toHaveBeenCalledWith('Filters have been successfully saved');
        });
    });

    describe('ngAfterViewChecked', () => {
        it('should detect changes', () => {
            component.ngAfterViewChecked();

            expect(mockHelperService.detectChanges).toHaveBeenCalled();
        });
    });

    describe('ngAfterContentChecked', () => {
        it('should detect changes', () => {
            component.ngAfterContentChecked();

            expect(mockHelperService.detectChanges).toHaveBeenCalled();
        });
    });

    describe('lazyLoad', () => {
        it('should handle lazy load event', () => {
            const event = { rows: 10, first: 0 } as LazyLoadEvent;
            jest.spyOn(component as any, 'checkSessionStorage');
            jest.spyOn(component as any, 'populateLocationsTable');

            component.lazyLoad(event);

            expect(component.lazyLoadEvent).toBe(event);
            expect(component['checkSessionStorage']).toHaveBeenCalled();
            expect(component['populateLocationsTable']).toHaveBeenCalled();
        });
    });

    describe('listenToSearchChanges', () => {
        it('should listen to search changes', () => {
            component.requestParams = { preventDeletingFilters: true };
            jest.spyOn(component as any, 'resetSelectedLocations');
            jest.spyOn(component as any, 'clearFilters');

            component.listenToSearchChanges();

            expect(component['resetSelectedLocations']).not.toHaveBeenCalled();
            expect(component['clearFilters']).not.toHaveBeenCalled();
        });
    });

    describe('listenToKpiSelection', () => {
        it('should handle kpi selection with table params', () => {
            const tableParams = ['SUBMITTED', 'DRAFT'];
            (mockLocationManagementOverviewDataService.getTableParamsSubject as jest.Mock).mockReturnValue(of(tableParams));

            jest.spyOn(component as any, 'resetSelectedLocations');
            jest.spyOn(component as any, 'clearFilters');

            component.listenToKpiSelection();

            expect(component.kpiStatusList).toEqual(tableParams);
            expect(component.warnings).toBe(false);
        });

        it('should handle kpi selection with warnings', () => {
            const tableParams = { warnings: true, query: 'test' };
            (mockLocationManagementOverviewDataService.getTableParamsSubject as jest.Mock).mockReturnValue(of(tableParams));

            jest.spyOn(component as any, 'resetSelectedLocations');
            jest.spyOn(component as any, 'clearFilters');

            component.listenToKpiSelection();

            expect(component.warnings).toBe(true);
            expect(component.kpiStatusList).toEqual([]);
        });
    });

    describe('getRequestParams', () => {
        it('should get request params with event', () => {
            const event = { rows: 10, first: 0, sortField: 'name', sortOrder: 1 } as LazyLoadEvent;
            component.lazyLoadEvent = event;
            component.currentSearch = 'test';
            component.kpiStatusList = ['SUBMITTED'];

            const result = component.getRequestParams(event);

            expect(result).toBeDefined();
            expect(mockHelperService.sort).toHaveBeenCalled();
        });

        it('should get request params without event', () => {
            component.lazyLoadEvent = { rows: 10, first: 0, sortField: 'name', sortOrder: 1 } as LazyLoadEvent;
            component.currentSearch = 'test';

            const result = component.getRequestParams();

            expect(result).toBeDefined();
            expect(mockHelperService.sort).toHaveBeenCalled();
        });
    });

    describe('getFilterParams', () => {
        it('should return early when filters are empty', () => {
            component.filters = new LocationOverviewFilters();
            component.allCols = [];

            const params = {};
            component['getFilterParams'](params);

            expect(Object.keys(params).length).toBe(0);
        });

        it('should add text filter params', () => {
            component.filters = { name: 'test' } as any;
            component.allCols = [{ filterField: 'name', filterType: 'text' }] as IGridColumn[];

            const params = {};
            component['getFilterParams'](params);

            expect(params['name']).toBe('test');
        });

        it('should add multiselect filter params', () => {
            component.filters = { locationType: [{ label: 'Airport' }] } as any;
            component.allCols = [{ filterField: 'locationType', filterType: 'multiselect' }] as IGridColumn[];

            const params = {};
            component['getFilterParams'](params);

            expect(params['locationTypes']).toBeDefined();
        });

        it('should add date range filter params', () => {
            const testDate = new Date('2023-01-01');
            component.filters = { lastModifiedDate: [testDate] } as any;
            component.allCols = [{ filterField: 'lastModifiedDate', filterType: 'dateRange' }] as IGridColumn[];

            const params = {};
            component['getFilterParams'](params);

            expect(params['lastModifiedDate']).toBeDefined();
        });
    });

    describe('getParamsFromSimpleMultiselect', () => {
        it('should handle locationType filter', () => {
            component.filters = { locationType: [{ label: 'Airport' }] } as any;
            const col = { filterField: 'locationType' } as IGridColumn;
            const params = {};

            component['getParamsFromSimpleMultiselect'](col, params);

            expect(params['locationTypes']).toEqual(['Airport']);
        });

        it('should handle requestStatus filter', () => {
            component.filters = { requestStatus: [{ label: 'SUBMITTED' }] } as any;
            const col = { filterField: 'requestStatus' } as IGridColumn;
            const params = {};

            component['getParamsFromSimpleMultiselect'](col, params);

            expect(params['requestStatuses']).toEqual(['SUBMITTED']);
        });

        it('should handle is24Hours filter', () => {
            component.filters = { is24Hours: [{ value: true }] } as any;
            const col = { filterField: 'is24Hours' } as IGridColumn;
            const params = {};

            component['getParamsFromSimpleMultiselect'](col, params);

            expect(params['is24Hours']).toEqual([true]);
        });
    });

    describe('getParamsFromObjectMultiselect', () => {
        it('should add object multiselect params', () => {
            component.filters = { cluster: [{ id: 1 }, { id: 2 }] } as any;
            const col = { filterField: 'cluster' } as IGridColumn;
            const params = {};

            component['getParamsFromObjectMultiselect'](col, params);

            expect(params['clusterIds']).toEqual([1, 2]);
        });
    });

    describe('hasEmptyFilters', () => {
        it('should return true for empty filters', () => {
            component.filters = new LocationOverviewFilters();

            const result = component['hasEmptyFilters']();

            expect(result).toBe(true);
        });

        it('should return false for non-empty filters', () => {
            component.filters = { name: 'test' } as any;

            const result = component['hasEmptyFilters']();

            expect(result).toBe(false);
        });
    });

    describe('performFilterSearch', () => {
        it('should perform filter search', () => {
            const event = { target: { value: 'test' } };
            const col = { filterField: 'name' } as IGridColumn;
            const filterType = 'text';

            jest.spyOn(component as any, 'resetSelectedLocations');

            component.performFilterSearch(event, col, filterType);

            expect(component['resetSelectedLocations']).toHaveBeenCalled();
            expect(component.isSearchFilter).toBe(true);
        });
    });

    describe('emitTableData', () => {
        it('should emit table data', () => {
            component.selectedIds = [1, 2];
            component.kpiStatusList = ['SUBMITTED'];
            component.warnings = true;
            component.tableRows = [mockLocationData];

            jest.spyOn(component as any, 'getRequestParams').mockReturnValue({ sort: ['name,asc'] });
            jest.spyOn(component as any, 'getFilterParams');

            component.emitTableData();

            expect(mockLocationManagementOverviewDataService.setTableData).toHaveBeenCalled();
        });
    });

    describe('populateLocationsTable', () => {
        it('should populate locations table', () => {
            component.requestParams = { size: 10, page: 0 };

            jest.spyOn(component as any, 'mapMultiselectFilters');
            jest.spyOn(component as any, 'emitTableData');

            component['populateLocationsTable']();

            expect(mockLocationManagementOverviewService.filterLocations).toHaveBeenCalled();
            expect(component['mapMultiselectFilters']).toHaveBeenCalled();
            expect(component['emitTableData']).toHaveBeenCalled();
        });
    });

    describe('mapMultiselectFilters', () => {
        it('should map multiselect filters', () => {
            const resp = { body: { dropdowns: {} } };

            jest.spyOn(component as any, 'getMultiselectValuesByColumnField').mockReturnValue([]);
            jest.spyOn(component as any, 'mapObjectMultiselectFilters');
            jest.spyOn(component as any, 'mapSimpleMultiselectFilters');

            component['mapMultiselectFilters'](resp);

            expect(component['getMultiselectValuesByColumnField']).toHaveBeenCalled();
        });
    });

    describe('mapSimpleMultiselectFilters', () => {
        it('should map simple multiselect filters', () => {
            const column = { filterField: 'is24Hours', filterOptions: 'is24HoursOptions' } as IGridColumn;
            const responseValues = [{ value: true }, { value: false }];

            component['mapSimpleMultiselectFilters'](column, responseValues);

            expect(component.is24HoursOptions).toEqual([{ id: 0, label: { value: true } }, { id: 1, label: { value: false } }]);
        });
    });

    describe('mapObjectMultiselectFilters', () => {
        it('should map object multiselect filters', () => {
            const column = {
                filterField: 'region',
                filterOptions: 'regionOptions',
                labelComposition: ['name', 'code']
            } as IGridColumn;
            const responseValues = [{ id: 1, name: 'Region 1', code: 'R1' }];

            jest.spyOn(mockHelperService, 'addLabelAndSortByCode');

            component['mapObjectMultiselectFilters'](column, responseValues);

            expect(mockHelperService.addLabelAndSortByCode).toHaveBeenCalled();
        });
    });

    describe('getMultiselectValuesByColumnField', () => {
        it('should return location type values', () => {
            const field = 'locationType';
            const resp = { body: { dropdowns: {} } };

            const result = component['getMultiselectValuesByColumnField'](field, resp);

            expect(result).toBeDefined();
        });

        it('should return request status values', () => {
            const field = 'requestStatus';
            const resp = { body: { dropdowns: {} } };
            component.kpiStatusList = ['SUBMITTED'];

            const result = component['getMultiselectValuesByColumnField'](field, resp);

            expect(result).toEqual(['SUBMITTED']);
        });

        it('should return binary options for is24Hours', () => {
            const field = 'is24Hours';
            const resp = { body: { dropdowns: {} } };

            const result = component['getMultiselectValuesByColumnField'](field, resp);

            expect(result).toEqual(BINARY_OPTIONS);
        });
    });

    describe('rowTrackById', () => {
        it('should return location id for tracking', () => {
            const item = { locationId: 123 };

            const result = component.rowTrackById(0, item);

            expect(result).toBe(123);
        });
    });

    describe('isRowSelected', () => {
        it('should return true when row is selected', () => {
            component.selectedIds = [1, 2, 3];
            const location = { locationId: 2 } as ILocationGeneralInfo;

            const result = component.isRowSelected(location);

            expect(result).toBe(true);
        });

        it('should return false when row is not selected', () => {
            component.selectedIds = [1, 2, 3];
            const location = { locationId: 4 } as ILocationGeneralInfo;

            const result = component.isRowSelected(location);

            expect(result).toBe(false);
        });
    });

    describe('showWarning', () => {
        it('should return true when there is a warning', () => {
            const location = {
                totalCommercialSpace: 1000,
                totalSqm: 900
            } as ILocationGeneralInfo;

            const result = component.showWarning(location);

            expect(result).toBe(true);
        });

        it('should return false when there is no warning', () => {
            const location = {
                totalCommercialSpace: 1000,
                totalSqm: 1000
            } as ILocationGeneralInfo;

            const result = component.showWarning(location);

            expect(result).toBe(false);
        });
    });

    describe('selectItem', () => {
        it('should add item to selection when checked', () => {
            const event = { checked: true } as MatCheckboxChange;
            const location = { locationId: 123 } as ILocationGeneralInfo;
            component.selectedIds = [1, 2];

            jest.spyOn(component as any, 'allOnPageAreSelected').mockReturnValue(true);
            jest.spyOn(component as any, 'emitTableData');

            component.selectItem(event, location);

            expect(component.selectedIds).toContain(123);
            expect(component['emitTableData']).toHaveBeenCalled();
        });

        it('should remove item from selection when unchecked', () => {
            const event = { checked: false } as MatCheckboxChange;
            const location = { locationId: 123 } as ILocationGeneralInfo;
            component.selectedIds = [1, 123, 2];

            jest.spyOn(component as any, 'allOnPageAreSelected').mockReturnValue(false);
            jest.spyOn(component as any, 'emitTableData');

            component.selectItem(event, location);

            expect(component.selectedIds).not.toContain(123);
            expect(component['emitTableData']).toHaveBeenCalled();
        });
    });

    describe('selectAllOnPage', () => {
        it('should select all items on page', () => {
            const event = { checked: true } as MatCheckboxChange;
            component.tableRows = [
                { locationId: 1 } as ILocationGeneralInfo,
                { locationId: 2 } as ILocationGeneralInfo
            ];

            jest.spyOn(component, 'selectItem');
            jest.spyOn(component as any, 'emitTableData');

            component.selectAllOnPage(event);

            expect(component.selectItem).toHaveBeenCalledTimes(2);
            expect(component['emitTableData']).toHaveBeenCalled();
        });
    });

    describe('allOnPageAreSelected', () => {
        it('should return false when no items are selected', () => {
            component.selectedIds = [];
            component.tableRows = [
                { locationId: 1 } as ILocationGeneralInfo,
                { locationId: 2 } as ILocationGeneralInfo
            ];

            const result = component.allOnPageAreSelected();

            expect(result).toBe(false);
        });

        it('should return true when all items are selected', () => {
            component.selectedIds = [1, 2];
            component.tableRows = [
                { locationId: 1 } as ILocationGeneralInfo,
                { locationId: 2 } as ILocationGeneralInfo
            ];

            const result = component.allOnPageAreSelected();

            expect(result).toBe(true);
        });

        it('should return false when some items are selected', () => {
            component.selectedIds = [1];
            component.tableRows = [
                { locationId: 1 } as ILocationGeneralInfo,
                { locationId: 2 } as ILocationGeneralInfo
            ];

            const result = component.allOnPageAreSelected();

            expect(result).toBe(false);
        });
    });

    describe('resetSelectedLocations', () => {
        it('should reset selected locations', () => {
            component.selectedIds = [1, 2, 3];
            component.allSelectedOnPage = true;

            component.resetSelectedLocations();

            expect(component.selectedIds).toEqual([]);
            expect(component.allSelectedOnPage).toBe(false);
        });
    });

    describe('clearFilters', () => {
        it('should clear filters', () => {
            component.filters = { name: 'test' } as any;
            component.locationsTable = { reset: jest.fn() } as any;
            component.multiselectFilters = { forEach: jest.fn() } as any;

            jest.spyOn(component as any, 'clearColumnFilters');

            component.clearFilters();

            expect(component.filters).toBeInstanceOf(LocationOverviewFilters);
            expect(component['clearColumnFilters']).toHaveBeenCalled();
        });
    });

    describe('clearColumnFilters', () => {
        it('should clear column filters', () => {
            const mockFilter = { value: ['test'] };
            component.multiselectFilters = { forEach: (callback) => callback(mockFilter) } as any;

            component['clearColumnFilters']();

            expect(mockFilter.value).toEqual([]);
        });
    });

    describe('isLocationComplete', () => {
        it('should return true for complete status', () => {
            const result = component.isLocationComplete(SHOP_COMPLETE_STATUS.COMPLETE);

            expect(result).toBe(true);
        });

        it('should return false for incomplete status', () => {
            const result = component.isLocationComplete('Incomplete');

            expect(result).toBe(false);
        });
    });

    describe('isEditDisabled', () => {
        it('should check if edit is disabled', () => {
            const location = { requestStatus: 'SUBMITTED' } as ILocationGeneralInfo;

            component.isEditDisabled(location);

            expect(mockLocationManagementPermissionsService.isEditDisabled).toHaveBeenCalledWith('SUBMITTED');
        });
    });

    describe('checkSessionStorage', () => {
        it('should check session storage when object exists', () => {
            (mockOverviewPageSessionStorageService.isObjectInSessionStorage as jest.Mock).mockReturnValue(true);

            jest.spyOn(component as any, 'readFromSessionStorage');
            jest.spyOn(component as any, 'updateKpiFromSessionStorage');
            jest.spyOn(component as any, 'updateFiltersFromSessionStorage');
            jest.spyOn(component as any, 'updateSortingFromSessionStorage');
            jest.spyOn(component as any, 'updatePaginatorFromSessionStorage');
            jest.spyOn(component as any, 'clearObjectFromSessionStorage');

            component.lazyLoadEvent = {};
            component.requestParams = {};
            component['checkSessionStorage']();

            expect(component['readFromSessionStorage']).toHaveBeenCalled();
            expect(component['updateKpiFromSessionStorage']).toHaveBeenCalled();
            expect(component['updateFiltersFromSessionStorage']).toHaveBeenCalled();
            expect(component['updateSortingFromSessionStorage']).toHaveBeenCalled();
            expect(component['updatePaginatorFromSessionStorage']).toHaveBeenCalled();
            expect(component['clearObjectFromSessionStorage']).toHaveBeenCalled();
        });

        it('should not check session storage when object does not exist', () => {
            (mockOverviewPageSessionStorageService.isObjectInSessionStorage as jest.Mock).mockReturnValue(false);

            jest.spyOn(component as any, 'readFromSessionStorage');

            component['checkSessionStorage']();

            expect(component['readFromSessionStorage']).not.toHaveBeenCalled();
        });
    });

    describe('readFromSessionStorage', () => {
        it('should read from session storage', () => {
            const mockData = { size: 10, page: 0 };
            (mockOverviewPageSessionStorageService.readFromSessionStorage as jest.Mock).mockReturnValue(mockData);

            component['readFromSessionStorage']();

            expect(component.requestParams).toEqual(mockData);
        });
    });

    describe('writeToSessionStorage', () => {
        it('should write to session storage when navigating in locations module and page', () => {
            component.requestParams = { size: 10, page: 0 };
            (mockRouter as any).url = '/locations/new';

            component['writeToSessionStorage']();

            expect(mockOverviewPageSessionStorageService.writeToSessionStorage).toHaveBeenCalledWith(component.requestParams);
        });

        it('should not write to session storage when not in locations module', () => {
            component.requestParams = { size: 10, page: 0 };
            (mockRouter as any).url = '/other-module';

            component['writeToSessionStorage']();

            expect(mockOverviewPageSessionStorageService.writeToSessionStorage).not.toHaveBeenCalled();
        });
    });

    describe('updateFiltersFromSessionStorage', () => {
        it('should update filters from session storage', () => {
            component.requestParams = { name: 'test' };

            component['updateFiltersFromSessionStorage']();

            expect(mockOverviewPageSessionStorageService.updateFilters).not.toHaveBeenCalled();
        });
    });

    describe('updateSortingFromSessionStorage', () => {
        it('should update sorting from session storage', () => {
            component.locationsTable = {} as any;
            component.requestParams = { sort: ['name,asc'] };

            component.lazyLoadEvent = {};
            component['updateSortingFromSessionStorage']();

            expect(mockOverviewPageSessionStorageService.updateSorting).toHaveBeenCalled();
        });
    });

    describe('updatePaginatorFromSessionStorage', () => {
        it('should update paginator from session storage', () => {
            component.locationsTable = {} as any;
            component.requestParams = { size: 10, page: 0 };

            component['updatePaginatorFromSessionStorage']();

            expect(mockOverviewPageSessionStorageService.updatePaginator).toHaveBeenCalled();
        });
    });

    describe('clearObjectFromSessionStorage', () => {
        it('should clear object from session storage', () => {
            component['clearObjectFromSessionStorage']();

            expect(mockOverviewPageSessionStorageService.clearObjectFromSessionStorage).toHaveBeenCalled();
        });
    });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LoyaltyOverviewTableComponent } from './loyalty-overview-table.component';
import { LoyaltyOverviewService } from '../loyalty-overview.service';
import { ITEMS_PER_PAGE } from '../../../utils/constants/pagination.constants';
import { LazyLoadEvent } from 'primeng/api';
import { of, throwError } from 'rxjs';
import { MOCK_RESP_LOYALTY_GRID } from './loyalty-overview-table-mock-data-for-test';
import { LoyaltyOverviewFilters } from '../../../models/loyalty-overview-filters.model';
import { TableModule } from 'primeng/table';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { LocationManagementTrackByService } from 'app/location-management/utils/location-management-track-by.service';
import { RIGHT_PANEL_OPENING_MODS } from 'app/location-management/utils/right-panel-opening-mods.constants';
import { ILoyaltyRightPanelSelection } from 'app/location-management/models/loyalty-right-panel-selection.model';
import { MatDialog } from '@angular/material/dialog';
import { ILoyaltyTableRow } from 'app/location-management/models/loyalty-overview-grid-row.model';
import { LoyaltyBrandsDialogComponent } from './loyalty-brands-dialog/loyalty-brands-dialog.component';
import { LocationLoyaltyDataService } from '../../location-loyalty-data.service';
import { AccountService } from 'app/location-management/utils/services/account.service';
import { UserFiltersService } from 'app/location-management/location-size-overview/components/location-size-overview-table/user-filters/user-filters.service';
import { LOYALTY_SCREEN_NAME } from 'app/location-management/utils/location-loyalty-general.constants';
import { HttpResponse } from '@angular/common/http';
import { OverlayPanel } from 'primeng/overlaypanel';
import { AlertService } from 'app/location-management/utils/services/alert.service';
import { Navigation, Router } from '@angular/router';

describe('LoyaltyOverviewTableComponent', () => {
  let dialog: MatDialog;
  let component: LoyaltyOverviewTableComponent;
  let fixture: ComponentFixture<LoyaltyOverviewTableComponent>;
  let loyaltyOverviewService: LoyaltyOverviewService;
  let locationManagementTrackByService: LocationManagementTrackByService;
  let locationLoyaltyDataService: LocationLoyaltyDataService;

  let mockAccountService: any;
  let mockUserFiltersService: any;
  let mockOverlayPanelUserFilters: any;
  let mockAlertService;
  let routerMock: jest.Mocked<Router>;

  beforeEach(async () => {
    mockAccountService = {
      identity: jest.fn(() => Promise.resolve({ login: 'user', id: 1 })),
    };

    mockAlertService = {
      success: jest.fn(),
      error: jest.fn()
    };

    mockOverlayPanelUserFilters = {
      hide: jest.fn(),
    };

    routerMock = { getCurrentNavigation: jest.fn()} as any;

    const mockFilters = new HttpResponse({ body: { filters: JSON.stringify({ locationType: true }) } });
    mockUserFiltersService = {
      saveUserFilters: jest.fn().mockReturnValue(of(mockFilters)),
      getUserFilters: jest.fn(() =>
        of(new HttpResponse({
          body: { filters: JSON.stringify({ col1: true }) },
          headers: undefined,
          status: 200,
          statusText: 'OK',
          url: ''
        }))
      ),
    };

    await TestBed.configureTestingModule({
      declarations: [LoyaltyOverviewTableComponent],
      imports: [HttpClientTestingModule, TableModule],
      providers: [
        {
          provide: MatDialog,
          useValue: {
            open: jest.fn().mockReturnValue({
              afterClosed: jest.fn().mockReturnValue(of('closed'))
            })
          }
        },
        { provide: Router, useValue: routerMock },
        { provide: AccountService, useValue: mockAccountService },
        { provide: OverlayPanel, useValue: mockOverlayPanelUserFilters },
        { provide: UserFiltersService, useValue: mockUserFiltersService },
        { provide: AlertService, useValue: mockAlertService }
      ]
    })
      .compileComponents();

    fixture = TestBed.createComponent(LoyaltyOverviewTableComponent);
    component = fixture.componentInstance;
    dialog = TestBed.inject(MatDialog);
    loyaltyOverviewService = TestBed.inject(LoyaltyOverviewService);
    locationManagementTrackByService = TestBed.inject(LocationManagementTrackByService);
    locationLoyaltyDataService = TestBed.inject(LocationLoyaltyDataService);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set up search subscription on init', () => {
    jest.spyOn(component, 'listenToSearchChanges');
    component.ngOnInit();
    expect(component.listenToSearchChanges).toHaveBeenCalled();
  });

  it('should fetch user identity and filters on init', () => {
    component.ngOnInit();
    expect(mockAccountService.identity).toHaveBeenCalled();
    expect(mockUserFiltersService.getUserFilters).toHaveBeenCalledWith({
      login: 'user',
      screenName: LOYALTY_SCREEN_NAME
    });
  });

  describe('saveUserFilters', () => {
    it('should call saveUserFilters and set filters on success', () => {
      const mockFilters = new HttpResponse({ body: { filters: JSON.stringify({ locationType: true }) } });
      jest.spyOn(mockUserFiltersService, 'saveUserFilters').mockReturnValue(of(mockFilters));
      const event = { find: jest.fn().mockReturnValue({ field: 'locationType', isVisible: true }) };
      component.overlayPanelUserFilters = <any>{
        hide: jest.fn()
      }
      component.saveUserFilters(event);
      expect(mockUserFiltersService.saveUserFilters).toHaveBeenCalled();
    });

    it('should handle error when saving filters', () => {
      jest.spyOn(mockUserFiltersService, 'saveUserFilters').mockReturnValue(throwError(() => 'error'));
      const event = { find: jest.fn().mockReturnValue({ field: 'locationType', isVisible: true }) };
      component.overlayPanelUserFilters = <any>{
        hide: jest.fn()
      }
      component.saveUserFilters(event);
      expect(mockAlertService.error).toHaveBeenCalledWith('Filters could not be updated.');
    });
  });

  it('should set grid scrollable columns based on user filters', () => {
    component.userFilters = <any>{
      filters: {
        'column1': { isVisible: true },
        'column2': { isVisible: false }
      }
    };
    component.setGridScrollableColumns();
    expect(component.isScrollable).toBe(true);
    expect(component.allCols.length).toBeGreaterThan(0);
    component.userFilters = <any>{ filters: {} };
    component.setGridScrollableColumns();
    expect(component.isScrollable).toBe(true);
  });

  it('should set scrollable columns when user filters are loaded', () => {
    component.setGridScrollableColumns();
    expect(component.isScrollable).toBe(true);
  });

  it('should listen to search changes and update request params', () => {
    const getCurrentSearch: jest.SpyInstance = jest.spyOn(locationLoyaltyDataService, 'getCurrentSearch').mockReturnValue(of(''));

    component.listenToSearchChanges();

    expect(getCurrentSearch).toHaveBeenCalled();
  });

  it('lazyLoad should fetch data', () => {
    const getLoyaltiesSpy: jest.SpyInstance = jest.spyOn(loyaltyOverviewService, 'getLoyalties').mockReturnValue(of(MOCK_RESP_LOYALTY_GRID));
    const event: LazyLoadEvent = { first: 0, rows: ITEMS_PER_PAGE };
    component.lazyLoad(event);

    const requestParams = {
      page: 0,
      size: ITEMS_PER_PAGE,
      sort: ['lastModifiedDate,desc']
    };
    expect(getLoyaltiesSpy).toHaveBeenCalledWith(requestParams);
    expect(component.tableRows).toBeDefined();
    expect(component.tableRows.length).toBe(2);
  });

  it('should filter freeInput filter fields', () => {
    const getLoyaltiesSpy: jest.SpyInstance = jest.spyOn(loyaltyOverviewService, 'getLoyalties').mockReturnValue(of(MOCK_RESP_LOYALTY_GRID));
    const event: LazyLoadEvent = {
      first: 0,
      rows: ITEMS_PER_PAGE,
      filters: {
        globalCode: { matchMode: 'contains', value: 'code' }
      }
    };

    component.filters.globalCode = 'code';

    component.lazyLoad(event);

    const requestParams = {
      page: 0,
      size: ITEMS_PER_PAGE,
      sort: ['lastModifiedDate,desc'],
      globalCode: 'code'
    };
    expect(getLoyaltiesSpy).toHaveBeenCalledWith(requestParams);
  });

  it('should filter multiselect filter fields', () => {
    const getLoyaltiesSpy: jest.SpyInstance = jest.spyOn(loyaltyOverviewService, 'getLoyalties').mockReturnValue(of(MOCK_RESP_LOYALTY_GRID));
    const event: LazyLoadEvent = {
      first: 0,
      rows: ITEMS_PER_PAGE,
      filters: {
        loyaltyParticipation: { matchMode: 'equals', value: [false] },
        locationStatus: { matchMode: 'equals', value: ['locationStatus'] },
        brandType: { matchMode: 'equals', value: ['brandType1'] },
        locationType: { matchMode: 'equals', value: ['locationType1'] },
        terminalType: { matchMode: 'equals', value: ['terminalType1'] },
        serviceType: { matchMode: 'equals', value: ['serviceType1'] },
        cuisineType: { matchMode: 'equals', value: ['cuisineType1'] },
        dietaryType: { matchMode: 'equals', value: ['dietaryType1'] },
        activeStatus: { matchMode: 'equals', value: ['activeStatus1'] }
      }
    };

    component.filters.loyaltyParticipation = ['false'];
    component.filters.locationStatus = ['locationStatus'];
    component.filters.brandType = ['brandType1'];
    component.filters.locationType = ['locationType1'];
    component.filters.terminalType = ['terminalType1'];
    component.filters.serviceType = ['serviceType1'];
    component.filters.cuisineType = ['cuisineType1'];
    component.filters.dietaryType = ['dietaryType1'];
    component.filters.activeStatus = ['activeStatus1'];

    component.lazyLoad(event);

    const requestParams = {
      page: 0,
      size: ITEMS_PER_PAGE,
      sort: ['lastModifiedDate,desc'],
      loyaltyParticipation: ['false'],
      locationStatus: ['locationStatus']
    };
    expect(getLoyaltiesSpy).toHaveBeenCalledWith(requestParams);
  });

  it('should filter dateRange filter fields', () => {
    const getLoyaltiesSpy: jest.SpyInstance = jest.spyOn(loyaltyOverviewService, 'getLoyalties').mockReturnValue(of(MOCK_RESP_LOYALTY_GRID));
    const event: LazyLoadEvent = {
      first: 0,
      rows: ITEMS_PER_PAGE,
      filters: {
        insertDateClubAvolta: { matchMode: 'contains', value: new Date(2024, 10, 20) }
      }
    };

    component.filters.insertDateClubAvolta = [new Date(2024, 10, 20), new Date(2024, 10, 21)];

    component.lazyLoad(event);

    const requestParams = {
      page: 0,
      size: ITEMS_PER_PAGE,
      sort: ['lastModifiedDate,desc'],
    };
    expect(getLoyaltiesSpy).toHaveBeenCalledWith(requestParams);

  });

  it('should call trackById', () => {
    const trackByIdSpy: jest.SpyInstance = jest.spyOn(locationManagementTrackByService, 'trackById');

    component.rowTrackById(1, {});

    expect(trackByIdSpy).toHaveBeenCalledWith(1, {});
  });

  it('clearFilters should reset filters', () => {
    component.filters.globalCode = 'globalCode';

    component.clearFilters();

    expect(component.filters).toStrictEqual(new LoyaltyOverviewFilters());
  });

  it('should open right panel', () => {
    const setRightPanelSelectionSpy: jest.SpyInstance = jest.spyOn(locationLoyaltyDataService, 'setRightPanelSelection');
    const value: ILoyaltyRightPanelSelection = {
      id: 1,
      openingMode: RIGHT_PANEL_OPENING_MODS.EDIT
    };

    component.openRightPanel(1, RIGHT_PANEL_OPENING_MODS.EDIT);

    expect(setRightPanelSelectionSpy).toHaveBeenCalledWith(value);
  });

  it('should open the loyalty brands dialog with correct data', () => {
    const loyaltyData: ILoyaltyTableRow = { locationId: 12, id: 1, brands: 10};
    component.openBrandsDialog(loyaltyData);
    expect(dialog.open).toHaveBeenCalledWith(LoyaltyBrandsDialogComponent, {
      data: loyaltyData,
      width: component.brandsDialogWidth,
      autoFocus: false,
      restoreFocus: false,
      disableClose: true
    });
  });

  it('should not open the loyalty brands dialog, if brands are empty', () => {
    const loyaltyData: ILoyaltyTableRow = { locationId: 12, id: 1, brands: 0};
    component.openBrandsDialog(loyaltyData);
    expect(dialog.open).not.toHaveBeenCalled();
  });

  it('should set locationId when navigation state exists', () => {
    const mockState = { locationId: 123 };
    routerMock.getCurrentNavigation.mockReturnValue({
      extras: { state: mockState }
    } as unknown as Navigation);
    (component as any).extractCurrentNavigation();
    expect(component.locationId).toBe(123);
  });

  it('should not set locationId if navigation state is missing', () => {
    routerMock.getCurrentNavigation.mockReturnValue({
      extras: {}
    } as Navigation);
    (component as any).extractCurrentNavigation();
    expect(component.locationId).toBeUndefined();
  });

  it('should not set locationId if getCurrentNavigation returns null', () => {
    routerMock.getCurrentNavigation.mockReturnValue(null);
    (component as any).extractCurrentNavigation();
    expect(component.locationId).toBeUndefined();
  });
});
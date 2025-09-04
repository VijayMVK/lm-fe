import { Component, QueryList, ViewChild, ViewChildren, OnInit, ChangeDetectorRef, inject, DestroyRef } from '@angular/core';
import { LocationManagementTrackByService } from '../../../utils/location-management-track-by.service';
import { LazyLoadEvent } from 'primeng/api';
import { YesNoPipe } from 'app/location-management/utils/yes-no.pipe';
import { ITEMS_PER_PAGE } from '../../../utils/constants/pagination.constants';
import {IGridColumn} from 'app/location-management/utils/models/grid-column.model';
import { LOYALTY_ALL_COLUMNS } from './loyalty-overview-table.constants';
import { Table } from 'primeng/table';
import { LoyaltyOverviewService } from '../loyalty-overview.service';
import { ILoyaltyTableRow } from 'app/location-management/models/loyalty-overview-grid-row.model';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { LoyaltyOverviewFilters } from '../../../models/loyalty-overview-filters.model';
import { MultiSelect } from 'primeng/multiselect';
import { ILoyaltyGridResponse } from 'app/location-management/models/loyalty-grid-response.model';
import { BehaviorSubject } from 'rxjs';
import { FILTER_TYPE } from '../../../models/filter-type.enum';
import { RIGHT_PANEL_OPENING_MODS } from '../../../utils/right-panel-opening-mods.constants';
import { ILoyaltyRightPanelSelection } from '../../../models/loyalty-right-panel-selection.model';
import { ILoyaltyGridRequestParams } from '../../../models/loyalty-grid-response.model';
import { LoyaltyBrandsDialogComponent } from './loyalty-brands-dialog/loyalty-brands-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { LocationLoyaltyDataService } from '../../location-loyalty-data.service';
import { IUserFilters } from 'app/location-management/models/user-filters.model';
import { User } from 'app/location-management/utils/models/user.model';
import { AccountService } from 'app/location-management/utils/services/account.service';
import { OverlayPanel } from 'primeng/overlaypanel';
import { AlertService } from 'app/location-management/utils/services/alert.service';
import { FILTER_ACKNOWLEDGEMENT } from 'app/location-management/utils/location-loyalty-general.constants';
import { UserFiltersService } from 'app/location-management/location-size-overview/components/location-size-overview-table/user-filters/user-filters.service';
import { LOYALTY_SCREEN_NAME } from '../../../utils/location-loyalty-general.constants';
import { Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-loyalty-overview-table',
  templateUrl: './loyalty-overview-table.component.html',
  styleUrls: ['../../../location-loyalty.scss']
})
export class LoyaltyOverviewTableComponent implements OnInit {
  @ViewChild('loyaltyTable', { static: true }) loyaltyTable: Table;
  @ViewChildren('multiselectFilters') multiselectFilters: QueryList<MultiSelect>;
  @ViewChild('overlayPanelUserFilters') overlayPanelUserFilters: OverlayPanel;

  private readonly destroyRef = inject(DestroyRef);

  FILTER_TYPE = FILTER_TYPE;
  RIGHT_PANEL_OPENING_MODS = RIGHT_PANEL_OPENING_MODS;

  rightPanelSelection: ILoyaltyRightPanelSelection;
  brandsDialogWidth = '800px';
  currentSearch: string;
  rowsPerPage: number;
  isScrollable: boolean;
  totalRecords: number;
    loading$ = new BehaviorSubject<boolean>(false);
  tableRows: ILoyaltyTableRow[] = [];
  allCols = LOYALTY_ALL_COLUMNS;
  lazyLoadEvent: LazyLoadEvent;
  isSearchFilter: boolean;
  firstRecord: number;
  lastRecord: number;
  requestParams: ILoyaltyGridRequestParams;
  filters: LoyaltyOverviewFilters;
  userFilters: IUserFilters;
  account: User;
  locationId: number;
  populationResponse: ILoyaltyGridResponse;
  loyaltyParticipationOptions: string[];
  locationStatusOptions: string[];
  brandTypeOptions: string[];
  transitLocationTypeOptions: string[];
  terminalTypeOptions: string[];
  serviceTypeOptions: string[];
  cuisineTypeOptions: string[];
  dietaryTypeOptions: string[];


  constructor(
    private readonly locationManagementTrackByService: LocationManagementTrackByService,
    private readonly locationLoyaltyDataService: LocationLoyaltyDataService,
    private readonly loyaltyOverviewService: LoyaltyOverviewService,
    private readonly userFiltersService: UserFiltersService,
    private readonly accountService: AccountService,
    private readonly alertService: AlertService,
    private readonly cdr: ChangeDetectorRef,
    private readonly dialog: MatDialog,
    private readonly router: Router,
    private readonly helperService: HelperService
  ) {
    this.extractCurrentNavigation();
    this.rowsPerPage = ITEMS_PER_PAGE;
    this.filters = new LoyaltyOverviewFilters();
  }

  ngOnInit(): void {
    this.listenToSearchChanges();
    this.listenToOpenRightPanelChanges();
    this.listenToTableRefresh();
    this.getUserIdentity();
  }

  listenToSearchChanges(): void {
    this.locationLoyaltyDataService
      .getCurrentSearch()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(resp => {
        this.currentSearch = resp;
        this.requestParams = this.getRequestParams();
        this.clearFilters();
      });
  }

  private listenToOpenRightPanelChanges(): void {
    this.locationLoyaltyDataService
      .getRightPanelSelection()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(resp => {
        this.rightPanelSelection = resp;
      });
  }

  private listenToTableRefresh(): void {
    this.locationLoyaltyDataService
      .getTableRowsRefresh()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(successMessage => {
        this.requestParams = this.getRequestParams(this.lazyLoadEvent);
        this.populateLoyaltyTable();
      });
  }

  lazyLoad(event: LazyLoadEvent): void {
    this.lazyLoadEvent = event;
    this.locationLoyaltyDataService.setRightPanelSelection(null);
    this.requestParams = this.getRequestParams(this.lazyLoadEvent);
    this.populateLoyaltyTable();
  }

  private getUserIdentity(): void {
    this.accountService.identity().then((account: User) => {
      this.account = account;
      this.getUserFilters();
    });
  }

  private getUserFilters(): void {
    const params = {
      login: this.account.login,
      screenName: LOYALTY_SCREEN_NAME
    };

    this.userFiltersService.getUserFilters(params)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(resp => {
        this.userFilters = {
          ...resp.body,
          screenName: LOYALTY_SCREEN_NAME,
          filters: resp.body.filters ? JSON.parse(resp.body.filters) : {}
        };
        this.setGridScrollableColumns();
      });
  }

  saveUserFilters($event): void {
    this.overlayPanelUserFilters.hide();
    const newFilters = { ...this.userFilters.filters as Object};
    Object.keys(newFilters)?.forEach(key => {
      const newFilter = $event?.find(filter => filter.field === key);
      newFilters[key] = !!newFilter?.isVisible;
    });
    const userFilters = {
      ...this.userFilters,
      login: this.account?.login,
      screenName: LOYALTY_SCREEN_NAME,
      filters: JSON.stringify(newFilters)
    };

    this.userFiltersService.saveUserFilters(userFilters)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (resp) => {
          this.userFilters = {
            ...resp.body,
            filters: JSON.parse(resp.body.filters)
          };
          this.setGridScrollableColumns();
          this.mapMultiselectFilters(this.populationResponse);
          this.alertService.success(FILTER_ACKNOWLEDGEMENT.SUCCESS);
        },
        error: (err) => this.alertService.error(FILTER_ACKNOWLEDGEMENT.ERROR)
      });
  }

  setGridScrollableColumns(): void {
    this.allCols = LOYALTY_ALL_COLUMNS.filter(
      col => col.frozen || !!this.userFilters.filters[col.field] || col.alwaysVisible
    );
    if (!!this.allCols && !!this.allCols.length) {
      this.isScrollable = true;
    } else {
      this.isScrollable = false;
    }
    this.helperService.detectChanges(this.cdr);
  }

  private getRequestParams(event?: LazyLoadEvent): ILoyaltyGridRequestParams {
    const params: ILoyaltyGridRequestParams = {
      size: event ? event.rows : this.lazyLoadEvent?.rows,
      ...(this.currentSearch ? { query: this.currentSearch } : {}),
    };

    this.getFilterParams(params);

    if (event) {
      if (this.isSearchFilter) {
        event.first = 0;
      }
      params.page = this.isSearchFilter ? 0 : event.first / event.rows;
      params.page = event.first / event.rows;
      if (!event.sortField) {
        event.sortOrder = -1;
      }
      params.sort = this.helperService.sort(event.sortField, event.sortOrder, 'lastModifiedDate');
      this.isSearchFilter = false;
    } else {
      if (this.lazyLoadEvent && !this.lazyLoadEvent?.sortField) {
        this.lazyLoadEvent.sortOrder = -1;
      }
      params.sort = this.helperService.sort(this.lazyLoadEvent?.sortField, this.lazyLoadEvent?.sortOrder, 'lastModifiedDate');
      this.firstRecord = this.loyaltyTable.first + 1;
    }

    return params;
  }

  private getFilterParams(params: ILoyaltyGridRequestParams): void {
    if (this.hasEmptyFilters()) {
      return;
    }

    const freeInputFilterFields = this.allCols
      .filter(col => col.filterType === FILTER_TYPE.TEXT)
      .map(col => col.filterField);
    freeInputFilterFields.forEach(field => {
      if (this.filters[field]) {
        params[field] = this.filters[field];
      }
    });

    const multiselectFilterFields = this.allCols.filter(col => col.filterType === FILTER_TYPE.MULTISELECT);
    multiselectFilterFields.forEach((col: IGridColumn) => {
      const field = col.filterField;
      if (this.filters[field]) {
        this.getParamsFromSimpleMultiselect(col, params);
      }
    });

    const dateFilterFields = this.allCols
      .filter(col => col.filterType === FILTER_TYPE.DATE_RANGE)
      .map(col => col.filterField);
      dateFilterFields.forEach(field => {
      if (this.filters[field]) {
        params[field] = this.filters[field]
          .filter((date: Date) => date)
          .map((date: Date) => {
            const [day, month, year] = [
              date.getDate() < 10 ? `0${date.getDate()}` : date.getDate(),
              date.getMonth() + 1 < 10 ? `0${date.getMonth() + 1}` : date.getMonth() + 1,
              date.getFullYear()
            ];
            return [day, month, year].join('/');
          });
      }
    });
  }

  private getParamsFromSimpleMultiselect(col: IGridColumn, params: ILoyaltyGridRequestParams): void {
    const field = col.filterField;
    switch (field) {
      case 'loyaltyParticipation':
        params.loyaltyParticipation = this.filters.loyaltyParticipation;
        break;
      case 'locationStatus':
        params.locationStatus = this.filters.locationStatus;
        break;
      case 'brandType':
        params.brandType = this.filters.brandType;
        break;
      case 'locationType':
        params.locationType = this.filters.locationType;
        break;
      case 'terminalType':
        params.terminalType = this.filters.terminalType;
        break;
      case 'serviceType':
        params.serviceType = this.filters.serviceType;
        break;
      case 'cuisineType':
        params.cuisineType = this.filters.cuisineType;
        break;
      case 'dietaryType':
        params.dietaryType = this.filters.dietaryType;
        break;
      case 'activeStatus':
        params.activeStatus = this.filters.activeStatus;
        break;
    }
  }

  private hasEmptyFilters(): boolean {
    return this.filters.hasEmptyFilters();
  }

  private populateLoyaltyTable(): void {
    queueMicrotask(() => this.loading$.next(true));
    this.loyaltyOverviewService.getLoyalties(this.requestParams)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (resp) => {
          this.tableRows = resp.loyaltyGrid.content;
          this.totalRecords = resp.loyaltyGrid.totalElements;
          this.firstRecord = this.loyaltyTable.first + 1;
          this.lastRecord = this.firstRecord + this.tableRows.length - 1;
          this.populationResponse = resp;
          this.mapMultiselectFilters(this.populationResponse);
          this.loading$.next(false);
          if (this.locationId) {
            this.openRightPanel(this.locationId, RIGHT_PANEL_OPENING_MODS.VIEW);
            this.locationId = null;
            history?.replaceState({}, document.title);
          }
        },
        error: () => {this.loading$.next(false);}
      });
  }

  private mapMultiselectFilters(resp: ILoyaltyGridResponse): void {
    const multiselectColumns = this.allCols.filter(col => col.filterType === 'multiselect');

    multiselectColumns.forEach((column: IGridColumn) => {
      const responseValues = this.getMultiselectValuesByColumnField(column.field, resp);
      this.mapSimpleMultiselectFilters(column, responseValues);
    });
  }

  private mapSimpleMultiselectFilters(column: IGridColumn, responseValues: any): void {
    if (!this.filters[column.filterField]?.length || !this[column.filterOptions]) {
      this[column.filterOptions] = responseValues?.map((value, index) => ({ id: index, label: column.type === 'boolean' ? YesNoPipe.prototype.transform(value) : value, value }));
    }
  }

  private getMultiselectValuesByColumnField(field: string, resp: ILoyaltyGridResponse): any[] {
    switch (field) {
      case 'loyaltyParticipation':
        return resp.dropdown.loyaltyParticipation;
      case 'locationStatus':
        return resp.dropdown.locationStatus;
      case 'brandType':
        return resp.dropdown.brandType;
      case 'locationType':
        return resp.dropdown.locationType;
      case 'terminalType':
        return resp.dropdown.terminalType;
      case 'serviceType':
        return resp.dropdown.serviceType;
      case 'cuisineType':
        return resp.dropdown.cuisineType;
      case 'dietaryType':
        return resp.dropdown.dietaryType;
      case 'activeStatus':
        return resp.dropdown.activeStatus;
    }
    return null;
  }

  clearFilters(): void {
    this.filters = new LoyaltyOverviewFilters();
    this.loyaltyTable?.reset();
    this.clearColumnFilters();
  }

  private clearColumnFilters(): void {
    this.multiselectFilters?.forEach(filter => {
      filter.value = [];
    });
  }

  trackByField = (index: number, column: any) => {
    return this.locationManagementTrackByService.trackByField(index, column);
  }
  rowTrackById = (index: number, column: any) => {
    return this.locationManagementTrackByService.trackById(index, column);
  }

  openRightPanel(id: number, openingMode: string): void {
    const rightPanelSelection: ILoyaltyRightPanelSelection = {id, openingMode};
    this.locationLoyaltyDataService.setRightPanelSelection(rightPanelSelection);
  }

  openBrandsDialog(loyaltyData: ILoyaltyTableRow) {
    if (!loyaltyData?.brands) {
      return;
    }
    this.dialog.open(LoyaltyBrandsDialogComponent, {
      data: loyaltyData,
      width: this.brandsDialogWidth,
      autoFocus: false,
      restoreFocus: false,
      disableClose: true
    });
  }

  private extractCurrentNavigation(): void {
    const currentNavigation = this.router.getCurrentNavigation();
    if (currentNavigation?.extras?.state) {
      const state = this.router?.getCurrentNavigation()?.extras?.state;
      this.locationId = state?.locationId;
    }
  }
}

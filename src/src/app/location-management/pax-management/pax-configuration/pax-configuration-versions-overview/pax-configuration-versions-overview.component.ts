import { ChangeDetectorRef, Component, DestroyRef, EventEmitter, inject, Input, Output, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { DiscardChangesDialogComponent } from 'app/location-management/discard-changes-dialog/discard-changes-dialog.component';
import { LocationManagementTrackByService } from 'app/location-management/utils/location-management-track-by.service';
import { IPaxConfigurationSelection } from 'app/location-management/utils/pax-configuration-selection.model';
import { PaxPermissionsService } from 'app/location-management/utils/pax-permissions.service';
import { IVersion } from 'app/location-management/utils/version.model';
import { USER_ROLE_TYPES } from '../../../utils/constants/user-types.constants';
import { ITEMS_PER_PAGE } from 'app/location-management/utils/constants/pagination.constants';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { LazyLoadEvent } from 'primeng/api';
import { Table } from 'primeng/table';
import { PaxConfigurationService } from '../pax-configuration.service';
import { PAX_CONFIGURATION_VERSIONS_OVERVIEW_COLUMNS } from './pax-configuration-versions-overview-table.constants';
import { BehaviorSubject } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-versions-overview',
    templateUrl: './pax-configuration-versions-overview.component.html',
    styleUrls: ['../../../pax-management.scss']
})
export class PaxConfigurationVersionsOverviewComponent {
    @ViewChild('versionsTable') versionsTable: Table;
    private readonly destroyRef = inject(DestroyRef);

    @Input() set paxConfiguration(config: IPaxConfigurationSelection) {
        this.configuration = config;
        delete this.selectedVersion;
        this.checkForVersions();
    }

    @Output() onVersionSelect = new EventEmitter<IVersion>();
    @Output() onPreviousVersionDetection = new EventEmitter<IVersion>();

    configuration: IPaxConfigurationSelection;
    tableColumns = PAX_CONFIGURATION_VERSIONS_OVERVIEW_COLUMNS;
    rowsPerPage = ITEMS_PER_PAGE;
    rows: IVersion[] = [];
    lazyLoadEvent: LazyLoadEvent;
    totalRecords: number;
    firstRecord: number;
    lastRecord: number;
    selectedVersion: IVersion;
    requestParams: any;
    hasVersions: boolean;
    wasFetched: boolean;
    isEditorOpen: boolean;
    dialogWidth = '500px';
    isPaxContributorOrSupervisor: boolean;
    loading$ = new BehaviorSubject<boolean>(false);

    constructor(
        public locationManagementTrackByService: LocationManagementTrackByService,
        public helperService: HelperService,
        public cdr: ChangeDetectorRef,
        public paxConfigService: PaxConfigurationService,
        public paxPermissionsService: PaxPermissionsService,
        public dialog: MatDialog
    ) {}

    ngOnInit() {
        this.isPaxContributorOrSupervisor = this.getPaxContributorOrSupervisor();
    }

    checkForVersions(): void {
        const params: any = {
            subregionId: this.configuration.subregion.id,
            countryId: this.configuration.country.id,
            ...(this.configuration?.company ? { companyId: this.configuration?.company?.id } : {}),
            ...(this.configuration?.operation ? { operationId: this.configuration?.operation?.id } : {})
        };

        this.paxConfigService.checkForVersions(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            this.hasVersions = resp;
            this.wasFetched = true;
        });
    }

    lazyLoad($event: LazyLoadEvent): void {
        this.lazyLoadEvent = $event;
        this.requestParams = this.getRequestParams(this.lazyLoadEvent);
        this.populateVersionsTable();
    }

    getRequestParams(event: LazyLoadEvent): void {
        const params: any = {
            subregionId: this.configuration.subregion.id,
            countryId: this.configuration.country.id,
            ...(this.configuration?.company ? { companyId: this.configuration?.company?.id } : {}),
            ...(this.configuration?.operation ? { operationId: this.configuration?.operation?.id } : {}),
            page: event.first / event.rows,
            size: event.rows
        };

        if (!event.sortField) {
            event.sortOrder = -1;
        }
        params.sort = this.helperService.sort(event.sortField, event.sortOrder, 'id');

        return params;
    }

    private populateVersionsTable() {
        queueMicrotask(() => this.loading$.next(true));
        this.paxConfigService
            .getVersions(this.requestParams)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(
            {
                next: resp => {
                    this.rows = resp.body['content'];
                    this.totalRecords = resp.body['totalElements'];
                    this.firstRecord = this.versionsTable.first + 1;
                    this.lastRecord = this.firstRecord + this.rows.length - 1;
                    this.loading$.next(false);
                    this.helperService.detectChanges(this.cdr);
                },
                error: () => {this.loading$.next(false);}
            }
        );
    }

    endDateIsMissing(): boolean {
        return this.selectedVersion && !this.selectedVersion.endDate;
    }

    conditionallySelectVersion(version: IVersion): void {
        this.endDateIsMissing() && this.isPaxContributorOrSupervisor ? this.triggerDiscardDialog(version) : this.selectVersion(version);
    }

    getPaxContributorOrSupervisor(): boolean {
        const mostPermissiveRole = this.paxPermissionsService.getMostPermissiveRoleAvailable();
        return [USER_ROLE_TYPES.PAX_CONTRIBUTOR, USER_ROLE_TYPES.PAX_SUPERVISOR].includes(mostPermissiveRole.value);
    }

    triggerDiscardDialog(version: IVersion): void {
        this.dialog
            .open(DiscardChangesDialogComponent, {
                width: this.dialogWidth,
                autoFocus: false,
                restoreFocus: false
            })
            .afterClosed()
            .subscribe(resp => {
                if (resp) {
                    this.selectVersion(version);
                }
            });
    }

    selectVersion(version: IVersion): void {
        this.selectedVersion = version;
        this.onVersionSelect.emit(this.selectedVersion);

        const previousVersion = this.getPreviousVersion(version);
        this.onPreviousVersionDetection.emit(previousVersion);
    }

    getPreviousVersion(version: IVersion): IVersion {
        const indexForPrevious = this.rows.findIndex(v => v.id === version.id) + 1;
        const previousVersion = this.rows[indexForPrevious];
        return previousVersion;
    }

    addFirstVersion(): void {
        this.isEditorOpen = true;
        this.onVersionSelect.emit({});
    }

    rowTrackById = (item: any) => item.id;
}

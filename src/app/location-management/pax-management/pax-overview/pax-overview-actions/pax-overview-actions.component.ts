import { DatePipe } from '@angular/common';
import { Component, DestroyRef, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { PAX_FULL_EXPORT_TOOLTIP, PAX_SUMMARY_EXPORT_TOOLTIP } from 'app/location-management/utils/location-management-messages.constants';
import { IPaxOverviewSelection } from 'app/location-management/utils/pax-overview-selection.model';
import { IPaxPeriod } from 'app/location-management/utils/pax-period.model';
import { PaxPermissionsService } from 'app/location-management/utils/pax-permissions.service';
import { PaxOverviewParamsService } from '../pax-overview-params.service';
import { PaxOverviewService } from '../pax-overview.service';
import { PaxDataUploadIndicatorDialogComponent } from './pax-data-upload-indicator-dialog/pax-data-upload-indicator-dialog.component';
import { USER_ROLE_TYPES } from '../../../utils/constants/user-types.constants';
import { ParsingInProgressDialogComponent } from 'app/location-management/parsing-in-progress-dialog/parsing-in-progress-dialog.component';
import { PAX_CAROUSEL_ITEMS } from 'app/location-management/utils/location-carousel.constants';
import { ParsingInProgressService } from 'app/location-management/parsing-in-progress-dialog/parsing-in-progress.service';
import * as fileSaver from 'file-saver';
import { _uniqBy } from 'app/lodash-utils/utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-overview-actions',
    templateUrl: './pax-overview-actions.component.html',
    styleUrls: ['../../../pax-management.scss']
})
export class PaxOverviewActionsComponent implements OnInit{
    private readonly destroyRef = inject(DestroyRef);
    
    @Input() configuration: IPaxOverviewSelection;
    @Input() paxDataType: any;
    @Input() period: IPaxPeriod;
    @Input() granularity;
    @Output() onGridRefresh: EventEmitter<void> = new EventEmitter();

    dialogWidth = '900px';
    isPaxByTerminal: boolean;
    hasUploadAccess: boolean;
    PAX_SUMMARY_EXPORT_TOOLTIP = PAX_SUMMARY_EXPORT_TOOLTIP;
    PAX_FULL_EXPORT_TOOLTIP = PAX_FULL_EXPORT_TOOLTIP;
    parsingInProgressDialogRef: MatDialogRef<ParsingInProgressDialogComponent, any>;

    constructor(
        private readonly paxOverviewService: PaxOverviewService,
        public dialog: MatDialog,
        public datePipe: DatePipe,
        public paxOverviewParamsService: PaxOverviewParamsService,
        private readonly paxPermissionsService: PaxPermissionsService,
        private readonly parsingInProgressService: ParsingInProgressService
    ) { }

    ngOnInit() {
        this.isPaxByTerminal = this.paxOverviewParamsService.getIsPaxByTerminalParam(this.paxDataType);
        this.hasUploadAccess = this.isUploadDisplayed();
    }

    isUploadDisplayed(): boolean {
        const mostPermissiveRole = this.paxPermissionsService.getMostPermissiveRoleAvailable();
        return [USER_ROLE_TYPES.PAX_CONTRIBUTOR, USER_ROLE_TYPES.PAX_SUPERVISOR].includes(mostPermissiveRole.value);
    }

    openUploadDialog(): void {
        this.dialog
            .open(PaxDataUploadIndicatorDialogComponent, {
                data: {
                    configuration: this.configuration,
                    paxDataType: this.paxDataType,
                    dataGranularity: this.granularity
                },
                panelClass: 'update-dialog-panel',
                width: this.dialogWidth,
                autoFocus: false,
                restoreFocus: false,
                disableClose: true
            })
            .afterClosed()
            .subscribe(atLeastOneSuccessfulFile => {
                if (atLeastOneSuccessfulFile) {
                    this.onGridRefresh.emit();
                }
            });
    }

    exportExcel(isMainShop: boolean): void {
        const params = {
            isMainShop,
            subregionIds: this.configuration.subregions.map(subregion => subregion.id),
            countryIds: _uniqBy(this.configuration.countries, 'id').map(c => c.id),
            companyIds: this.configuration.companies.map(comp => comp.id),
            period: this.paxOverviewParamsService.getPeriodParam(this.period, this.granularity),
            isTerminalShop: this.paxOverviewParamsService.getIsPaxByTerminalParam(this.paxDataType),
            isMonthly: this.paxOverviewParamsService.getIsMonthlyParam(this.granularity)
        };

        this.displayParsingInProgressDialog();
        this.paxOverviewService.exportExcel(params).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            const blob = new Blob([resp.body], { type: 'octet/stream' });
            const filename = resp.headers.get('filename');
            const downloadFile = fileSaver.saveAs(blob, filename);
            window.open(downloadFile, '_self');
            this.parsingInProgressDialogRef.close();
        });
    }

    displayParsingInProgressDialog(): void {
        this.parsingInProgressDialogRef = this.parsingInProgressService.openParsingInProgressDialog(PAX_CAROUSEL_ITEMS);
    }
}

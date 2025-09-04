import {Component, DestroyRef, inject, OnInit} from '@angular/core';
import {CompanyManagementOverviewDataService} from '../company-management-overview-data.service';
import {CompanyManagementOverviewService} from '../company-management-overview.service';
import {MatDialogRef} from '@angular/material/dialog';
import {
  ParsingInProgressDialogComponent
} from 'app/location-management/parsing-in-progress-dialog/parsing-in-progress-dialog.component';
import {ParsingInProgressService} from 'app/location-management/parsing-in-progress-dialog/parsing-in-progress.service';
import {COMPANY_CAROUSEL_ITEMS} from 'app/location-management/utils/location-carousel.constants';
import * as fileSaver from 'file-saver';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-company-management-overview-actions',
    templateUrl: './company-management-overview-actions.component.html',
    styleUrls: ['../../location-management.scss']
})
export class CompanyManagementOverviewActionsComponent implements OnInit {
    private readonly destroyRef = inject(DestroyRef);
    
    exportStandardView = 'exportStandardView';
    exportDetailedView = 'exportDetailedView';

    gridHasRows: boolean;
    exportParams: any;
    parsingInProgressDialogRef: MatDialogRef<ParsingInProgressDialogComponent, any>;

    constructor(
        private companyManagementOverviewDataService: CompanyManagementOverviewDataService,
        private companyManagementOverviewService: CompanyManagementOverviewService,
        private parsingInProgressService: ParsingInProgressService
    ) {}

    ngOnInit() {
        this.listenToExportParamsChange();
    }

    listenToExportParamsChange() {
        this.companyManagementOverviewDataService
            .getTableData()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.exportParams = resp.exportParams;
                this.gridHasRows = resp.gridHasRows;
            });
    }

    exportExcel(exportMethod: string): void {
        this.displayParsingInProgressDialog();
        this.companyManagementOverviewService[exportMethod](this.exportParams).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            const blob = new Blob([resp.body], { type: 'octet/stream' });
            const filename = resp.headers.get('filename');
            const downloadFile = fileSaver.saveAs(blob, filename);
            window.open(downloadFile, '_self');
            this.parsingInProgressDialogRef.close();
        });
    }

    displayParsingInProgressDialog(): void {
        this.parsingInProgressDialogRef = this.parsingInProgressService.openParsingInProgressDialog(COMPANY_CAROUSEL_ITEMS);
    }
}

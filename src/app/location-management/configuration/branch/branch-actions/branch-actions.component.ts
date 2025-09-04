import {Component, DestroyRef, inject, OnInit} from '@angular/core';
import {
  ParsingInProgressDialogComponent
} from 'app/location-management/parsing-in-progress-dialog/parsing-in-progress-dialog.component';
import {ParsingInProgressService} from 'app/location-management/parsing-in-progress-dialog/parsing-in-progress.service';
import {CONFIGURATION_CAROUSEL_ITEMS} from 'app/location-management/utils/location-carousel.constants';
import {BranchAddEditDialogComponent} from '../branch-add-edit-dialog/branch-add-edit-dialog.component';
import {BranchDataService} from '../branch-data.service';
import {BranchService} from '../branch.service';
import {MatDialog, MatDialogRef} from '@angular/material/dialog';
import * as fileSaver from 'file-saver';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-branch-actions',
    templateUrl: './branch-actions.component.html',
    styleUrls: ['../../configuration-management.scss']
})
export class BranchActionsComponent implements OnInit {
    private readonly destroyRef = inject(DestroyRef);
    
    exportParams: any;
    gridHasRows: boolean;
    parsingInProgressDialogRef: MatDialogRef<ParsingInProgressDialogComponent, any>;
    private readonly dialogWidth = '600px';

    constructor(
        private readonly parsingInProgressService: ParsingInProgressService,
        private readonly branchDataService: BranchDataService,
        private readonly branchService: BranchService,
        private readonly dialog: MatDialog
    ) {}

    ngOnInit() {
        this.listenToExportParamsChange();
    }

    openAddEditDialog() {
        this.dialog.open(BranchAddEditDialogComponent, {
            width: this.dialogWidth,
            autoFocus: false,
            restoreFocus: false
        });
    }

    listenToExportParamsChange() {
        this.branchDataService
            .getTableData()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.exportParams = resp.exportParams;
                this.gridHasRows = resp.gridHasRows;
            });
    }

    exportExcel(): void {
        const { locationIds, ...requestParams } = this.exportParams;

        this.displayParsingInProgressDialog();
        this.branchService
            .exportExcel(requestParams, locationIds)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                const blob = new Blob([resp.body], { type: 'octet/stream' });
                const filename = resp.headers.get('filename');
                const downloadFile = fileSaver.saveAs(blob, filename);
                window.open(downloadFile, '_self');
                this.parsingInProgressDialogRef.close();
            });
    }

    displayParsingInProgressDialog(): void {
        this.parsingInProgressDialogRef = this.parsingInProgressService.openParsingInProgressDialog(CONFIGURATION_CAROUSEL_ITEMS);
    }
}

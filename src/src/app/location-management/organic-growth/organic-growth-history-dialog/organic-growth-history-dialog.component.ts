import { AfterViewInit, ChangeDetectorRef, Component, DestroyRef, inject, Inject, OnInit, ViewChild } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import {IGridColumn} from 'app/location-management/utils/models/grid-column.model';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { TreeNode } from 'primeng/api';
import { TreeTable } from 'primeng/treetable';
import { HISTORY_STANDARD_COLUMNS } from './organic-growth-history-dialog.constants';
import { OrganicGrowthOverviewService } from '../organic-growth-overview.service';
import { IOrganicGrowthHistory, IOrganicGrowthHistoryData, IOrganicGrowthHistoryParameter } from '../../models/organic-growth.model';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-organic-growth-history-dialog',
    templateUrl: './organic-growth-history-dialog.component.html',
    styleUrls: ['../../organic-growth.scss']
})
export class OrganicGrowthHistoryDialogComponent implements OnInit, AfterViewInit {
    @ViewChild('historyTreeTable', { static: true }) historyTreeTable: TreeTable;

    tableColumns: IGridColumn[];
    rows: TreeNode[] = [];
    treeTableVerticalScrollbarClass: string;

    private readonly destroyRef = inject(DestroyRef);

    constructor(
        private readonly dialogRef: MatDialogRef<OrganicGrowthHistoryDialogComponent>,
        private readonly organicGrowthOverviewService: OrganicGrowthOverviewService,
        @Inject(MAT_DIALOG_DATA) public data: IOrganicGrowthHistoryData,
        public helperService: HelperService,
        public cdr: ChangeDetectorRef
    ) { }

    ngOnInit() {
        this.tableColumns = HISTORY_STANDARD_COLUMNS;
        this.getHistoryData();
    }

    ngAfterViewInit(): void {
        this.fixTableAlignment();
    }

    fixTableAlignment(): void {
        setTimeout(() => {
            this.treeTableVerticalScrollbarClass = this.helperService.treeTableHasVerticalScrollbar(this.historyTreeTable);
            this.helperService.detectChanges(this.cdr);
        });
    }

    getHistoryData(): void {
        const requestParam: IOrganicGrowthHistoryParameter = {
            fieldName: this.data?.selectedField,
            ogId: this.data?.ogId
        };
        this.organicGrowthOverviewService
            .getHistory(requestParam)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.rows = this.mapDataToRegularField(resp);
            });
    }

    mapDataToRegularField(history: IOrganicGrowthHistory[]): TreeNode[] {
        const treeNodes = history?.map(row => ({
            data: {
                ...row,
                history: row?.historyField?.history
            }
        }));
        return treeNodes;
    }

    close(): void {
        this.dialogRef.close();
    }
}

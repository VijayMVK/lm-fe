import {AfterViewInit, ChangeDetectorRef, Component, DestroyRef, inject, Inject, OnInit, ViewChild} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {IGridColumn} from 'app/location-management/utils/models/grid-column.model';
import { CompanyAddEditFormField } from '../utils/models/form-field.model';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import {TreeNode} from 'primeng/api';
import {TreeTable} from 'primeng/treetable';
import {CompanyManagementAddEditService} from '../company-management-add-edit/company-management-add-edit.service';
import {HISTORY_STANDARD_COLUMNS} from './company-management-history-table.constants';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-company-management-history-dialog',
    templateUrl: './company-management-history-dialog.component.html',
    styleUrls: ['../location-management.scss']
})
export class CompanyManagementHistoryDialogComponent implements OnInit, AfterViewInit {
    @ViewChild('historyTreeTable', { static: true }) private historyTreeTable: TreeTable;

    private readonly destroyRef = inject(DestroyRef);
    
    companyId: number;
    selectedField: CompanyAddEditFormField;
    tableColumns: IGridColumn[];
    rows: TreeNode[] = [];
    treeTableVerticalScrollbarClass: string;

    constructor(
        private dialogRef: MatDialogRef<CompanyManagementHistoryDialogComponent>,
        private companyManagementAddEditService: CompanyManagementAddEditService,
        @Inject(MAT_DIALOG_DATA) public data: any,
        public helperService: HelperService,
        public cdr: ChangeDetectorRef
    ) {
        this.selectedField = this.data.selectedField;
        this.companyId = this.data.companyId;
    }

    ngOnInit() {
        this.tableColumns = HISTORY_STANDARD_COLUMNS;
        this.getHistoryData();
    }

    ngAfterViewInit(): void {
        this.fixTableAlignment();
    }

    private fixTableAlignment(): void {
        setTimeout(() => {
            this.treeTableVerticalScrollbarClass = this.helperService.treeTableHasVerticalScrollbar(this.historyTreeTable);
            this.helperService.detectChanges(this.cdr);
        });
    }

    getHistoryData(): void {
        this.companyManagementAddEditService
            .getHistory({
                fieldName: this.selectedField.field,
                id: this.companyId
            })
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.rows = this.mapDataToRegularField(resp.body);
            });
    }

    mapDataToRegularField(history: any[]): TreeNode[] {
        const treeNodes = history.map(row => ({
            data: {
                ...row,
                history: row.historyField.history
            }
        }));
        return treeNodes;
    }

    close(): void {
        this.dialogRef.close();
    }
}

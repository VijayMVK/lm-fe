import { Component, DestroyRef, inject, Inject, OnInit, ViewChild } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { LocationAddEditFormField } from 'app/location-management/utils/models/form-field.model';
import {IGridColumn} from 'app/location-management/utils/models/grid-column.model';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { TreeNode } from 'primeng/api';
import { LocationManagementAddEditService } from '../location-management-add-edit/location-management-add-edit.service';
import { IWorkingDay } from '../models/working-days.model';
import { WORKING_DAYS_DEFAULT_VALUES } from '../utils/location-management-form-sections/location-management-form-fields.constants';
import { LocationManagementTrackByService } from '../utils/location-management-track-by.service';
import {
    HISTORY_CATEGORIES_COLUMNS,
    HISTORY_DYNAMIC_FIELDS,
    HISTORY_EXPANDABLE_FIELDS,
    HISTORY_FB_MULTIBRAND_COLUMNS,
    HISTORY_LOCAL_SHOP_POS_ID_COLUMNS,
    HISTORY_MULTIBRAND_COLUMNS,
    HISTORY_REASON_COLUMNS,
    HISTORY_STANDARD_COLUMNS,
    HISTORY_WORKING_DAYS_COLUMNS,
    TOTAL_OPERATIONAL_SPACE_COLUMNS
} from './location-management-history-table.constants';
import { SQM_VALUE } from '../units-of-measure/units-of-measure.constants';
import { ILocationHistoryDialogData } from '../models/location-management-history-dialog-data.model';
import { TreeTable } from 'primeng/treetable';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-location-management-history',
    templateUrl: './location-management-history-dialog.component.html',
    styleUrls: ['../location-management.scss']
})

export class LocationManagementHistoryDialogComponent implements OnInit {
    @ViewChild('historyTreeTable', { static: true }) private readonly historyTreeTable: TreeTable;

    private readonly destroyRef = inject(DestroyRef);

    SQM_VALUE = SQM_VALUE;

    locationId: number;
    selectedField: LocationAddEditFormField;

    tableColumns: IGridColumn[];
    rows: TreeNode[] = [];
    mappingMethod: string;
    treeTableVerticalScrollbarClass: string;
    unitOfMeasure: string;

    constructor(
        private readonly locationManagementAddEditService: LocationManagementAddEditService,
        public helperService: HelperService,
        readonly dialogRef: MatDialogRef<LocationManagementHistoryDialogComponent>,
        public locationManagementTrackByService: LocationManagementTrackByService,
        @Inject(MAT_DIALOG_DATA) public data: ILocationHistoryDialogData
    ) {}

    ngOnInit() {
        this.selectedField = this.data.selectedField;
        this.locationId = this.data.locationId;
        this.unitOfMeasure = this.data.unitOfMeasure;
        this.mapTableColumnsByField();
        this.getHistoryData();
    }

    ngAfterViewInit() {
        this.fixTableAlignment();
    }

    ngAfterViewChecked() {
        this.fixTableAlignment();
    }

    private fixTableAlignment(): void {
        setTimeout(() => {
            this.treeTableVerticalScrollbarClass = this.helperService.treeTableHasVerticalScrollbar(this.historyTreeTable);
        });
    }

    mapTableColumnsByField(): void {
        this.tableColumns = JSON.parse(JSON.stringify(HISTORY_STANDARD_COLUMNS));
        this.mappingMethod = 'mapDataToRegularField';

        if (!this.fieldIsExpandable() && !this.fieldIsDynamic()) {
            return;
        }

        switch (this.selectedField.field) {
            case 'categories':
                this.tableColumns = this.tableColumns.concat(HISTORY_CATEGORIES_COLUMNS);
                this.mappingMethod = 'mapDataToCategories';
                return;
            case 'localShopPosIds':
                this.tableColumns = this.tableColumns.concat(HISTORY_LOCAL_SHOP_POS_ID_COLUMNS);
                this.mappingMethod = 'mapDataToLocalShopPosIds';
                return;
            case 'workingDays':
                this.tableColumns = this.tableColumns.concat(HISTORY_WORKING_DAYS_COLUMNS);
                this.mappingMethod = 'mapDataToWorkingDays';
                return;
            case 'multiBrand':
                this.tableColumns = this.tableColumns.concat(HISTORY_MULTIBRAND_COLUMNS);
                this.mappingMethod = 'mapDataToMultiBrand';
                return;
            case 'fbMultiBrand':
                this.tableColumns = this.tableColumns.concat(HISTORY_FB_MULTIBRAND_COLUMNS);
                this.mappingMethod = 'mapDataToFbMultiBrand';
                return;
            case 'locationStatus':
                this.tableColumns.splice(1, 0, HISTORY_REASON_COLUMNS);
                this.mappingMethod = 'mapDataToLocationStatus';
                return;
            case 'totalCommercialSpace':
                this.tableColumns.splice(1, 0, TOTAL_OPERATIONAL_SPACE_COLUMNS);
                this.mappingMethod = 'mapDataTotoTalOperationalSpace';
                return;
        }
    }

    getHistoryData(): void {
        this.locationManagementAddEditService
            .getHistory({
                fieldName: this.selectedField.field,
                locationId: this.locationId
            })
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.rows = this[this.mappingMethod](resp);
            });
    }

    mapDataToCategories(history: any[]): TreeNode[] {
        const treeNodes: TreeNode[] = history.map(row => ({
            data: {
                ...row
            },
            children: [
                {
                    data: { categories: this.helperService.addLabelAndSortByCode(row.historyField.history, ['code', 'description']) }
                }
            ]
        }));
        return treeNodes;
    }

    mapDataToLocalShopPosIds(history: any[]): TreeNode[] {
        const treeNodes: TreeNode[] = history.map(row => ({
            data: {
                ...row
            },
            children: [
                {
                    data: { localShopPosIds: row.historyField.history }
                }
            ]
        }));
        return treeNodes;
    }

    mapDataToWorkingDays(history: any[]): TreeNode[] {
        const workingDaysMapper = WORKING_DAYS_DEFAULT_VALUES.map((day: IWorkingDay, index: number) => ({ day: day.workingDay, index }));

        history.forEach(historyRow => {
            historyRow.historyField.history.sort((day1: IWorkingDay, day2: IWorkingDay) => {
                const day1Index = workingDaysMapper.find(workingDay => day1.workingDay === workingDay.day).index;
                const day2Index = workingDaysMapper.find(workingDay => day2.workingDay === workingDay.day).index;
                return day1Index > day2Index ? 1 : -1;
            });
        });

        const treeNodes: TreeNode[] = history.map(row => ({
            data: {
                ...row
            },
            children: row.historyField.history.map(workingDay => ({
                data: {
                    ...workingDay
                }
            }))
        }));
        return treeNodes;
    }

    mapDataToMultiBrand(history: any[]): TreeNode[] {
        const treeNodes: TreeNode[] = history.map(row => ({
            data: {
                ...row
            },
            children: [
                {
                    data: {
                        multiBrand: row.historyField.history
                            ? this.helperService.addLabelAndSortByCode(row.historyField.history, ['code', 'description'])
                            : []
                    }
                }
            ]
        }));
        return treeNodes;
    }

    mapDataToFbMultiBrand(history: any[]): TreeNode[] {
        const treeNodes: TreeNode[] = history.map(row => ({
            data: row,
            children: [
                {
                    data: {
                        fbMultiBrand: row?.historyField?.history
                        ? this.helperService.addLabelAndSortByCode(row.historyField.history, ['code'])
                        : []
                    }
                }
            ]
        }));
        return treeNodes;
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

    mapDataToLocationStatus(history: any[]): TreeNode[] {
        const treeNodes = history.map(row => ({
            data: {
                ...row,
                history: row.historyField.history.split('-')[0],
                reason: row.historyField.history.split('-')[1]
            }
        }));
        return treeNodes;
    }

    mapDataTotoTalOperationalSpace(history: any[]): TreeNode[] {
        const treeNodes = history.map(row => ({
            data: {
                ...row,
                history: row.historyField.totalOperationalSpace,
                effectiveDate: row.historyField.effectiveDate
            }
        }));
        return treeNodes;
    }

    fieldIsDynamic(): boolean {
        return HISTORY_DYNAMIC_FIELDS.includes(this.selectedField.field);
    }

    fieldIsExpandable(): boolean {
        return HISTORY_EXPANDABLE_FIELDS.includes(this.selectedField.field);
    }

    close(): void {
        this.dialogRef.close();
    }
}

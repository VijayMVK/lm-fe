import { DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, DestroyRef, inject, Input, OnInit, ViewChild } from '@angular/core';
import { LocationManagementTrackByService } from 'app/location-management/utils/location-management-track-by.service';
import { IPaxByTerminalGridColumn } from 'app/location-management/utils/pax-by-terminal-column.model';
import { PAX_BY_TERMINAL } from 'app/location-management/utils/pax-data-type-options.constants';
import { IPaxOverviewSelection } from 'app/location-management/utils/pax-overview-selection.model';
import { IPaxPeriod } from 'app/location-management/utils/pax-period.model';
import { IPaxPeriodColumn } from 'app/location-management/utils/pax-table-period.model';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { TreeNode } from 'primeng/api';
import { TreeTable } from 'primeng/treetable';
import { PaxGridService } from '../../pax-grid.service';
import { PaxOverviewDataService } from '../../pax-overview-data.service';
import { PaxOverviewParamsService } from '../../pax-overview-params.service';
import { PaxOverviewService } from '../../pax-overview.service';
import { PAX_BY_TERMINAL_FROZEN_COLUMNS, PAX_BY_TERMINAL_PERIOD_COLUMN } from './pax-by-terminal-table.constants';
import { _cloneDeep, _uniqBy } from 'app/lodash-utils/utils';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-pax-by-terminal-grid',
    templateUrl: './pax-by-terminal-grid.component.html',
    styleUrls: ['../../../../pax-management.scss']
})
export class PaxByTerminalGridComponent implements OnInit {
    @ViewChild('paxByTerminalTable') paxByTerminalTable: TreeTable;

    private readonly destroyRef = inject(DestroyRef);
    
    @Input() period: IPaxPeriod;
    @Input() configuration: IPaxOverviewSelection;
    @Input() granularity;

    shouldRenderGrid: boolean;
    paxByTerminal = PAX_BY_TERMINAL;
    tableRows: TreeNode[] = [];
    gridFrozenColumns: IPaxByTerminalGridColumn[] = [];
    gridScrollableColumns: IPaxByTerminalGridColumn[] = [];
    gridFrozenWidth: number;
    allScrollableColumns: IPaxByTerminalGridColumn[] = [];
    numberOfDisplayedScrollableColumns = 5;
    isSearchFilter: boolean;
    treeTableVerticalScrollbarClass: string;
    selectedNode: TreeNode;
    id = 0;
    hideZeros: boolean;
    currentSearch: string;
    shouldScroll: boolean;
    shouldScrollToFirstRow: boolean;

    constructor(
        public locationManagementTrackByService: LocationManagementTrackByService,
        public paxOverviewDataService: PaxOverviewDataService,
        public helperService: HelperService,
        public datePipe: DatePipe,
        public paxOverviewService: PaxOverviewService,
        public paxGridService: PaxGridService,
        public cdr: ChangeDetectorRef,
        public paxOverviewParamsService: PaxOverviewParamsService
    ) {}

    ngOnInit() {
        this.listenToSearchChanges();
        this.resetColumns();
        setTimeout(() => {
            this.populatePaxByTerminalTable();
        });
    }

    resetColumns(): void {
        this.gridFrozenColumns = _cloneDeep(PAX_BY_TERMINAL_FROZEN_COLUMNS);
        this.gridScrollableColumns = [];
        this.allScrollableColumns = [];
        this.shouldRenderGrid = false;
    }

    populatePaxByTerminalTable(): void {
        setTimeout(() => {
            const params: any = {
                subregionIds: this.configuration.subregions.map(subregion => subregion.id),
                countryIds: _uniqBy(this.configuration.countries, 'id').map(country => country.id),
                period: this.paxOverviewParamsService.getPeriodParam(this.period, this.granularity),
                isMonthly: this.paxOverviewParamsService.getIsMonthlyParam(this.granularity)
            };
            this.paxOverviewService.getTableCountries(params)
                .pipe(takeUntilDestroyed(this.destroyRef))
                .subscribe(resp => {
                    if (!resp.body?.length) {
                        this.shouldRenderGrid = true;
                        return;
                    }
                    this.setPeriodColumns(resp.body[0].periods);
                    this.setTableToBeScrollable();
                    this.shouldRenderGrid = true;
                    this.tableRows = resp.body.map(country => this.mapCountriesToTreeNodes(country));
                });
            });
    }

    listenToSearchChanges(): void {
        this.paxOverviewDataService
            .getCurrentSearch()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.currentSearch = resp;
                this.shouldScroll = true;
                if (!this.currentSearch) {
                    this.shouldScrollToFirstRow = true;
                }
            });
    }

    refreshGrid(): void {
        this.resetColumns();
        this.populatePaxByTerminalTable();
    }

    private setTableToBeScrollable(): void {
        if (!this.paxGridService.hasScrollableColumns(this.gridScrollableColumns)) {
            this.gridScrollableColumns = _cloneDeep(this.gridFrozenColumns);
            delete this.gridFrozenColumns;
            delete this.gridFrozenWidth;
        }
    }

    setPeriodColumns(periods: IPaxPeriodColumn[]): void {
        periods.forEach((period: IPaxPeriodColumn, index: number) => {
            const column: IPaxByTerminalGridColumn = _cloneDeep(PAX_BY_TERMINAL_PERIOD_COLUMN);

            column.header = this.paxGridService.getColumnHeader(period, this.granularity);
            column.uploadedThroughPortal = period.uploadedThroughPortal;
            column.isEstimated = period.isEstimated;

            this.addColumn(column, index);
            this.gridScrollableColumns = this.paxGridService.getScrollableColumns(
                this.allScrollableColumns,
                this.numberOfDisplayedScrollableColumns
            );
        });
    }

    private addColumn(column: IPaxByTerminalGridColumn, index: number) {
        if (!index) {
            this.gridFrozenColumns = [...this.gridFrozenColumns, column];
            this.gridFrozenWidth = this.paxGridService.getGridFrozenWidth(this.gridFrozenColumns);
        } else {
            this.allScrollableColumns = [...this.allScrollableColumns, column];
        }
    }

    changeColumnsPage(event: any): void {
        this.gridScrollableColumns = this.allScrollableColumns.slice(event.first, event.first + event.rows);
        this.helperService.detectChanges(this.cdr);
    }

    hasMoreThanOnePage(): boolean {
        return this.allScrollableColumns.length / this.numberOfDisplayedScrollableColumns > 1;
    }

    mapCountriesToTreeNodes(data: any): TreeNode {
        const treeNode: TreeNode = {
            data: {
                ...data,
                id: this.id++,
                country: {
                    ...data.country,
                    label: this.helperService.setLabelOnEntity(data.country, ['code', 'name'])
                },
                subregion: {
                    ...data.subregion,
                    label: this.helperService.setLabelOnEntity(data.subregion, ['code', 'name'], 'shortName')
                }
            },
            leaf: false,
            expanded: false
        };
        return treeNode;
    }

    startMainExpansion(rows: TreeNode[]): void {
        rows.forEach(row => this.expandAll(row));
    }

    expandAll(row: TreeNode): void {
        if (row.leaf) {
            return;
        }
        const event = { node: row };
        this.onNodeExpand(event, true);
        row.expanded = true;
    }

    expandAllChildren(node: TreeNode, expandAll: boolean): void {
        if (expandAll) {
            node.children.forEach(child => {
                child.parent = node;
                this.expandAll(child);
            });
        }
    }

    collapseAll(): void {
        this.tableRows.forEach(row => (row.expanded = false));
        this.tableRows = [...this.tableRows];
    }

    onNodeExpand(event, expandAll?: boolean): void {
        const node: TreeNode = event.node;
        if (node.data.country) {
            this.getCompanies(event, expandAll);
        } else if (node.data.company) {
            this.getOperations(event, expandAll);
        } else if (node.data.operation) {
            this.getTerminals(event, expandAll);
        } else if (node.data.terminal) {
            this.getStores(event, expandAll);
        }
    }

    getCompanies(event, expandAll?: boolean): void {
        const node: TreeNode = event.node;
        const params: any = {
            subregionId: node.data.subregion.id,
            countryId: node.data.country.id,
            companyIds: this.configuration.companies.filter(comp => comp.countryId === node.data.country.id).map(comp => comp.id),
            period: this.paxOverviewParamsService.getPeriodParam(this.period, this.granularity),
            isMonthly: this.paxOverviewParamsService.getIsMonthlyParam(this.granularity)
        };

        this.paxOverviewService.getTableCompanies(params)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                node.children = this.mapCompaniesToTreeNodes(resp.body);
                this.tableRows = [...this.tableRows];
                this.treeTableVerticalScrollbarClass = this.helperService.treeTableHasVerticalScrollbar(this.paxByTerminalTable);
                this.expandAllChildren(node, expandAll);
            });
    }

    mapCompaniesToTreeNodes(data: any[]): TreeNode[] {
        const treeNodes: TreeNode[] = data.map(tableRow => ({
            data: {
                ...tableRow,
                id: this.id++,
                company: {
                    ...tableRow.company,
                    label: this.helperService.setLabelOnEntity(tableRow.company, ['code', 'name'])
                }
            },
            leaf: false,
            expanded: false
        }));
        return treeNodes;
    }

    getOperations(event: any, expandAll?: boolean): void {
        const node: TreeNode = event.node;
        const params: any = {
            subregionId: node.parent.data.subregion.id,
            countryId: node.parent.data.country.id,
            companyId: node.data.company.id,
            period: this.paxOverviewParamsService.getPeriodParam(this.period, this.granularity),
            isMonthly: this.paxOverviewParamsService.getIsMonthlyParam(this.granularity)
        };

        this.paxOverviewService.getOperations(params)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                node.children = this.mapOperationsToTreeNodes(resp.body);
                this.tableRows = [...this.tableRows];
                this.expandAllChildren(node, expandAll);
            });
    }

    mapOperationsToTreeNodes(data: any[]): TreeNode[] {
        const treeNodes = data.map(tableRow => ({
            data: {
                id: this.id++,
                periods: tableRow.periods,
                operation: {
                    ...tableRow.operation,
                    label: this.helperService.setLabelOnEntity(tableRow.operation, ['code', 'name'])
                }
            },
            leaf: false,
            expanded: false
        }));
        return treeNodes;
    }

    getTerminals(event: any, expandAll?: boolean): void {
        const node: TreeNode = event.node;
        const params: any = {
            subregionId: node.parent.parent.data.subregion.id,
            countryId: node.parent.parent.data.country.id,
            companyId: node.parent.data.company.id,
            operationId: node.data.operation.id,
            period: this.paxOverviewParamsService.getPeriodParam(this.period, this.granularity),
            isMonthly: this.paxOverviewParamsService.getIsMonthlyParam(this.granularity)
        };

        this.paxOverviewService.getTerminals(params)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                node.children = this.mapTerminalsToTreeNodes(resp.body);
                this.tableRows = [...this.tableRows];
                this.expandAllChildren(node, expandAll);
            });
    }

    mapTerminalsToTreeNodes(data: any[]): TreeNode[] {
        const treeNodes = data.map(tableRow => ({
            data: {
                ...tableRow,
                id: this.id++,
                terminal: {
                    ...tableRow.terminal,
                    label: this.helperService.setLabelOnEntity(tableRow.terminal, ['code', 'name'])
                }
            },
            leaf: false,
            expanded: false
        }));
        return treeNodes;
    }

    getStores(event: any, expandAll?: boolean) {
        const node: TreeNode = event.node;
        const params: any = {
            subregionId: node?.parent?.parent?.parent?.data?.subregion?.id,
            countryId: node?.parent?.parent?.parent?.data?.country?.id,
            companyId: node?.parent?.parent?.data?.company?.id,
            operationId: node?.parent?.data?.operation?.id,
            terminalId: node?.data?.terminal?.id,
            terminalPassengerTypeForPax: node?.data?.terminalPassengerType,
            period: this.paxOverviewParamsService.getPeriodParam(this.period, this.granularity),
            isMonthly: this.paxOverviewParamsService.getIsMonthlyParam(this.granularity)
        };

        this.paxOverviewService.getStores(params)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                node.children = this.mapStoresToTreeNodes(resp.body);
                this.tableRows = [...this.tableRows];
                this.expandAllChildren(node, expandAll);
            });
    }

    mapStoresToTreeNodes(data: any[]): TreeNode[] {
        const treeNodes = data.map(tableRow => ({
            data: {
                ...tableRow.location,
                id: this.id++,
                periods: tableRow.periods
            },
            leaf: true
        }));
        return treeNodes;
    }

    displayHighlightedValue(rowData: any, col: IPaxByTerminalGridColumn, tableCell): string {
        const value = this.getValue(col, rowData);

        this.scrollToFirstRowIfEmpty(tableCell);
        this.scrollToFirstMatch(value, tableCell);

        return value ? this.getHighlightedValue(value) : '';
    }

    private getValue(col: IPaxByTerminalGridColumn, rowData: any): string {
        let value: string;
        if (col.labelToDisplay) {
            value = rowData[col.field] ? rowData[col.field][col.labelToDisplay] : '';
        } else {
            value = rowData[col.field];
        }
        return value;
    }

    private scrollToFirstRowIfEmpty(tableCell: any): void {
        if (this.shouldScrollToFirstRow) {
            const scrollProperties: ScrollIntoViewOptions = {
                behavior: 'smooth'
            };
            tableCell.scrollIntoView(scrollProperties);
            this.shouldScrollToFirstRow = false;
        }
    }

    private scrollToFirstMatch(value: string, tableCell: any): void {
        if (!value || !this.currentSearch) {
            return;
        }

        if (this.shouldScroll && this.searchTermFound(value)) {
            this.shouldScroll = false;
            const scrollProperties: ScrollIntoViewOptions = {
                behavior: 'smooth'
            };
            tableCell.scrollIntoView(scrollProperties);
        }
    }

    private getHighlightedValue(value: string): string {
        let replacement;

        if (!this.currentSearch) {
            return value;
        }

        if (this.searchTermFound(value)) {
            const index = value.toLowerCase().indexOf(this.currentSearch.toLowerCase());
            const size = this.currentSearch.length;
            replacement = value.substring(index, index + size);
        }
        const searchTerm = new RegExp(this.currentSearch, 'gi');

        return value.replace(searchTerm, `<span class="bg-warning fw-700">${replacement}</span>`);
    }

    private searchTermFound(value: string): boolean {
        return value.toLowerCase().includes(this.currentSearch.toLowerCase());
    }

    toggleZeros(): void {
        this.hideZeros = !this.hideZeros;
    }

    hasValueOnAtLeastOnePeriod(rowNode): boolean {
        return rowNode?.node?.data?.periods?.some((period: IPaxPeriodColumn) => !!period.value);
    }

    rowTrackById = (index: number, item: any) => {
        if (item.node.data.locationId) {
            return item.node.data.locationId;
        } else if (item.node.data.terminal) {
            return item.node.data.terminal.id;
        } else if (item.node.data.operation) {
            return item.node.data.operation.id;
        } else if (item.node.data.company) {
            return item.node.data.company.id;
        } else if (item.node.data.country) {
            return item.node.data.country.id;
        }
    };
}

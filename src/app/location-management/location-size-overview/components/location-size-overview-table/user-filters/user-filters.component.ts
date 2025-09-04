import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatCheckboxChange } from '@angular/material/checkbox';
import {
    LOCATION_MANAGEMENT_ALL_COLUMNS
} from 'app/location-management/location-management-overview/components/location-management-overview-table/location-management-overview-table.constants';
import {IGridColumn} from 'app/location-management/utils/models/grid-column.model';
import { LOCATION_SIZE_ALL_COLS } from '../location-size-overview-table.constants';
import { IUserFilters } from 'app/location-management/models/user-filters.model';
import { ORGANIC_GROWTH_ALL_COLUMNS } from 'app/location-management/organic-growth/organic-growth-overview-table/organic-growth-overview-table.constants';
import { LOCATION_MANAGEMENT_MENU_TITLES } from 'app/location-management/utils/constants/menu-options.constants';
import { LOCATION_LAYOUT_ALL_COLUMNS } from 'app/location-management/location-layout-management/location-layout-overview/location-layout-overview-table/location-layout-overview-table.constants';
import { LOYALTY_SCREEN_NAME } from '../../../../utils/location-loyalty-general.constants';
import { LOYALTY_ALL_COLUMNS } from '../../../../location-loyalty/location-loyalty-overview/loyalty-overview-table/loyalty-overview-table.constants';

@Component({
    selector: 'jhi-user-filters',
    templateUrl: './user-filters.component.html',
    styleUrls: ['../../../../location-management.scss']
})
export class UserFiltersComponent {
    @Input() set userFilters(userFilters: IUserFilters) {
        if (!userFilters) {
            return;
        }
        this.instantiateColumns(userFilters);
        this.instantiateFilters(userFilters);
    }
    @Output() onUserFiltersSave: EventEmitter<any> = new EventEmitter();

    columns: IGridColumn[];
    filters: { header: string; field: string; isVisible: boolean }[] = [];

    constructor() {}

    instantiateColumns(userFilters: IUserFilters) {
        switch (userFilters.screenName) {
            case LOCATION_MANAGEMENT_MENU_TITLES.LOCATION_MANAGEMENT:
                this.columns = [...LOCATION_MANAGEMENT_ALL_COLUMNS];
                break;
            case LOCATION_MANAGEMENT_MENU_TITLES.LOCATION_SIZE:
                this.columns = [...LOCATION_SIZE_ALL_COLS];
                break;
            case LOCATION_MANAGEMENT_MENU_TITLES.LOCATION_LAYOUT_OVERVIEW:
                this.columns = [...LOCATION_LAYOUT_ALL_COLUMNS];
                break;
            case LOCATION_MANAGEMENT_MENU_TITLES.ORGANIC_GROWTH:
                this.columns = [...ORGANIC_GROWTH_ALL_COLUMNS];
                break;
            case LOYALTY_SCREEN_NAME:
                this.columns = [...LOYALTY_ALL_COLUMNS];
                break;
        }
    }

    instantiateFilters(userFilters: IUserFilters): void {
        if (!userFilters) {
            return;
        }
        this.filters = [];
        Object.keys(userFilters.filters)?.forEach(key => {
            const column: IGridColumn = this.columns.find(col => col.field === key);
            if (column) {
                this.filters.push({
                    header: column.header,
                    field: key,
                    isVisible: userFilters.filters[key]
                });
            }
        });

        this.sortFiltersByColumns();
    }

    sortFiltersByColumns(): void {
        this.filters.sort((f1, f2) => {
            const f1Index = this.columns.findIndex(col => col.field === f1.field);
            const f2Index = this.columns.findIndex(col => col.field === f2.field);

            return f1Index - f2Index;
        });
    }

    selectDeselectAll($event: MatCheckboxChange): void {
        this.filters.forEach(field => (field.isVisible = $event.checked));
    }

    allAreSelected(): boolean {
        return this.filters.every(field => !!field.isVisible);
    }

    save(): void {
        this.onUserFiltersSave.next(this.filters);
    }
}

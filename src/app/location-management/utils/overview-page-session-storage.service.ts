import { Injectable } from '@angular/core';
import { BINARY_OPTIONS } from './constants/binary-options.constants';
import {IGridColumn} from 'app/location-management/utils/models/grid-column.model';
import { Table } from 'primeng/table';
import { ICompanyOverviewFilters } from '../models/company-overview-filters.model';
import { getValuesFromConstant, ILocationOverviewFilters } from '../models/location-overview-filters.model';
import { COMPANY_TYPES } from './company-management-form.constants';
import { COMPANY_STATUS } from './company-management-general.constants';
import { LOCATION_STATUS, LOCATION_TYPES } from './location-management-form.constants';
import { ACTIVE_STATUS, REQUEST_STATUS, SHOP_COMPLETE_STATUS } from './location-management-general.constants';
import { TRANSIT_LOCATION_TYPE_OPTIONS } from '../models/transit-location-type-options.constants';

@Injectable({
    providedIn: 'root'
})
export class OverviewPageSessionStorageService {
    objectName: string;

    constructor() { }

    setObjectName(objName: string): void {
        this.objectName = objName;
    }

    isObjectInSessionStorage(): boolean {
        return !!sessionStorage[this.objectName];
    }

    readFromSessionStorage() {
        return JSON.parse(sessionStorage.getItem(this.objectName));
    }

    writeToSessionStorage(objValue: any): void {
        objValue = JSON.stringify(objValue);
        sessionStorage.setItem(this.objectName, objValue);
    }

    updatePaginator(overviewTable: Table, requestParams: any): void {
        if (!overviewTable) {
            return;
        }
        overviewTable.rows = requestParams.size;
        overviewTable.first = requestParams.page * requestParams.size;
    }

    updateSorting(overviewTable: Table, requestParams: any): void {
        if (!overviewTable || !requestParams?.sort?.length) {
            return;
        }
        const appliedSort = requestParams.sort.find((s: string) => s.includes(','));
        const [sortField, sortOrder] = appliedSort.split(',');
        overviewTable.sortField = sortField;
        overviewTable.sortOrder = sortOrder === 'asc' ? 1 : -1;
    }

    updateFilters(
        allColumns: IGridColumn[],
        requestParams: any,
        filters: ILocationOverviewFilters | ICompanyOverviewFilters,
        module: string
    ) {
        const textFilterFields = allColumns.filter(col => col.filterType === 'text').map(col => col.filterField);

        textFilterFields.forEach((f: string) => {
            filters[f] = requestParams?.[f];
        });

        const multiselectFilterFields = allColumns.filter(col => col.filterType === 'multiselect').map(col => col.filterField);

        multiselectFilterFields.forEach((f: string) => {
            if (requestParams?.[`${f}Ids`]) {
                filters[f] = requestParams[`${f}Ids`].map((id: number) => ({ id }));
            }

            if ((f === 'requestStatus' || f === 'requestStatuses') && Object.keys(requestParams).length > 0 && !!requestParams?.requestStatuses) {
                let allRequestStatuses;
                switch (module) {
                    case 'location':
                        allRequestStatuses = getValuesFromConstant(REQUEST_STATUS);
                        if (Array.isArray(allRequestStatuses) && allRequestStatuses.length > 0) {
                            filters['requestStatus'] = allRequestStatuses?.map((statusLabel: string, index: number) => ({
                                id: index,
                                label: statusLabel
                            }))?.filter(statusObject => requestParams?.requestStatuses?.includes(statusObject.label));
                        }
                        break;
                    case 'company':
                        allRequestStatuses = getValuesFromConstant(COMPANY_STATUS);
                        if (Array.isArray(allRequestStatuses) && allRequestStatuses.length > 0) {
                            filters['requestStatuses'] = allRequestStatuses?.map((statusLabel: string, index: number) => ({
                                id: index,
                                label: statusLabel
                            }))?.filter(statusObject => requestParams?.requestStatuses?.includes(statusObject.label));
                        }
                        break;
                }
            }

            if ((f === 'activeStatus' || f === 'activeStatuses') && !!requestParams.activeStatuses) {
                const allActiveStatuses = getValuesFromConstant(ACTIVE_STATUS);
                filters[module === 'location' ? 'activeStatus' : 'activeStatuses'] = allActiveStatuses
                    .map((statusLabel: string, index: number) => ({
                        id: index,
                        label: statusLabel
                    }))
                    .filter(statusObject => requestParams.activeStatuses.includes(statusObject.label));
            }

            if (f === 'completeStatus' && !!requestParams.completeStatuses) {
                const allcompleteStatuses = getValuesFromConstant(SHOP_COMPLETE_STATUS);
                filters['completeStatus'] = allcompleteStatuses
                    .map((statusLabel: string, index: number) => ({
                        id: index,
                        label: statusLabel
                    }))
                    .filter(statusObject => requestParams.completeStatuses.includes(statusObject.label));
            }

            if (f === 'locationType' && !!requestParams.locationTypes) {
                const allLocationTypes = getValuesFromConstant(LOCATION_TYPES);
                filters['locationType'] = allLocationTypes
                    .map((typeLabel: string, index: number) => ({
                        id: index,
                        label: typeLabel
                    }))
                    .filter(typeObject => requestParams.locationTypes.includes(typeObject.label));
            }

            if (f === 'companyTypes' && !!requestParams.companyTypes) {
                const allCompanyTypes = getValuesFromConstant(COMPANY_TYPES);
                filters['companyTypes'] = allCompanyTypes
                    .filter(typeObject => requestParams?.companyTypes?.includes(typeObject))
                    .map((typeLabel: string, index: number) => ({
                        id: index,
                        label: typeLabel
                    }));
            }

            if (f === 'type' && !!requestParams.types) {
                const allTransitLocationTypes = TRANSIT_LOCATION_TYPE_OPTIONS;
                filters['type'] = allTransitLocationTypes.filter(typeObject => requestParams.types.includes(typeObject.name));
            }

            if (f === 'is24Hours' && !!requestParams.is24Hours) {
                const is24HoursOptions = BINARY_OPTIONS;
                filters['is24Hours'] = is24HoursOptions.filter(binaryOption => requestParams.is24Hours.includes(binaryOption.value));
            }

            if (f === 'locationStatus' && !!requestParams.locationStatuses) {
                const locationStatusOptions = Object.keys(LOCATION_STATUS).map(key => LOCATION_STATUS[key]);
                filters['locationStatus'] = locationStatusOptions
                    .map((label: string, index: number) => ({
                        id: index,
                        label
                    }))
                    .filter(option => requestParams.locationStatuses.includes(option.label));
            }
        });

        const dateRangeFilterFields = allColumns.filter(col => col.filterType === 'dateRange').map(col => col.filterField);
        dateRangeFilterFields.forEach((f: string) => {
            if (requestParams?.[f]) {
                filters[f] = requestParams[f].map((date: string) => {
                    const [day, month, year] = date.split('/');
                    const mappedDate = [year, month, day].join('/');
                    return new Date(mappedDate);
                });
            }
        });

        const rangeFilterFields = allColumns?.filter(col => col?.filterType === 'range').map(col => col?.filterField);
        rangeFilterFields?.forEach((f: string) => {
            filters[f] = requestParams?.[f];
        });
    }

    updateGlobalSearch(): string {
        const sessionStorageObject = this.readFromSessionStorage();
        return sessionStorageObject?.['query'];
    }

    clearObjectFromSessionStorage() {
        sessionStorage.removeItem(this.objectName);
    }
}

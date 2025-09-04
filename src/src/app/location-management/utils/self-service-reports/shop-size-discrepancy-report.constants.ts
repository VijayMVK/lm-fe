import { ReportFormSection } from "../models/form-section.model";

const SHOP_SIZE_DISCREPANCY_REPORT_NAME = 'Shop size discrepancy report';

export const SHOP_SIZE_DISCREPANCY_REPORT: ReportFormSection = {
    name: SHOP_SIZE_DISCREPANCY_REPORT_NAME,
    fields: [
        {
            label: 'All locations',
            field: 'allLocations',
            formControlName: 'allLocations',
            inputType: 'checkbox',
            onChange: 'onLocationChange'
        },
        {
            label: 'Sub Region',
            field: 'subRegion',
            formControlName: 'sub region',
            inputType: 'multiselect',
            options: 'subRegions',
            onChange: 'onSubRegionChange',
            optionSelected: 'isSubRegionsSelected',
            allOptionSelected: 'allSubRegionsAreSelected'
        },
        {
            label: 'Country',
            field: 'country',
            formControlName: 'countries',
            inputType: 'multiselect',
            options: 'countries',
            onChange: 'onCountryChange',
            optionSelected: 'isCountrySelected',
            allOptionSelected: 'allCountriesAreSelected',
            parentField: 'subRegion'
        },
        {
            label: 'Company',
            field: 'company',
            formControlName: 'companies',
            inputType: 'multiselect',
            options: 'companies',
            onChange: 'onCompanyChange',
            optionSelected: 'isCompanySelected',
            allOptionSelected: 'allCompaniesAreSelected',
            parentField: 'country'
        },
        {
            label: 'From Month',
            field: 'startDate',
            formControlName: 'startDate',
            maxField: 'endDate',
            inputType: 'month',
            onChange: 'onDateChange',
            dateFilterMethod: 'startDateFilter'
        },
        {
            label: 'Up to Month',
            field: 'endDate',
            formControlName: 'endDate',
            minField: 'startDate',
            inputType: 'month',
            onChange: 'onDateChange',
            dateFilterMethod: 'endDateFilter'
        }
    ]
};
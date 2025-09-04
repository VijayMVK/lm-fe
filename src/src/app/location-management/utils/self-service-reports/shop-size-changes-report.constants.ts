import { ReportFormSection } from "../models/form-section.model";

const SHOP_SIZE_CHANGES_REPORT_NAME = 'Shop size changes report';

export const SHOP_SIZE_CHANGES_REPORT: ReportFormSection = {
    name: SHOP_SIZE_CHANGES_REPORT_NAME,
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
            label: 'Full historical date up to current month',
            field: 'fullHistorical',
            formControlName: 'fullHistorical',
            inputType: 'checkbox',
            onChange: 'onFullHistoricalChange'
        },
        {
            label: 'From date',
            field: 'startDate',
            formControlName: 'startDate',
            maxField: 'endDate',
            inputType: 'date',
            onChange: 'onDateChange',
            dateFilterMethod: 'startDateFilter'
        },
        {
            label: 'To date',
            field: 'endDate',
            formControlName: 'endDate',
            minField: 'startDate',
            inputType: 'date',
            onChange: 'onDateChange',
            dateFilterMethod: 'endDateFilter'
        }
    ]
};
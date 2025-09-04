import { ReportFormSection } from "../models/form-section.model";

const ORGANIC_GROWTH_DISCREPANCY_REPORT_NAME = 'Organic Growth discrepancy report';

export const ORGANIC_GROWTH_DISCREPANCY_REPORT: ReportFormSection = {
    name: ORGANIC_GROWTH_DISCREPANCY_REPORT_NAME,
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
            label: 'To Month',
            field: 'endDate',
            formControlName: 'endDate',
            minField: 'startDate',
            maxField: 'currentDate',
            inputType: 'month',
            onChange: 'onDateChange',
            dateFilterMethod: 'endDateFilter'
        }
    ]
};
import { ReportFormSection } from "../models/form-section.model";

const PAX_HISTORICAL_REPORT_NAME = 'Full historical PAX data';

export const PAX_HISTORICAL_REPORT: ReportFormSection = {
    name: PAX_HISTORICAL_REPORT_NAME,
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
            label: 'Full historical PAX up to current month',
            field: 'fullHistorical',
            formControlName: 'fullHistorical',
            inputType: 'checkbox',
            onChange: 'onFullHistoricalChange'
        },
        {
            label: 'From Month',
            field: 'startDate',
            formControlName: 'startDate',
            inputType: 'month',
            maxField: 'endDate',
            onChange: 'onDateChange',
            dateFilterMethod: 'startDateFilter'
        },
        {
            label: 'Up to Month',
            field: 'endDate',
            formControlName: 'endDate',
            inputType: 'month',
            minField: 'startDate',
            onChange: 'onDateChange',
            dateFilterMethod: 'endDateFilter'
        }
    ]
};
import { ReportFormSection } from './models/form-section.model';
import {
    COMPANY_HISTORICAL_REPORT,
    LOCATION_HISTORICAL_REPORT,
    LOCATION_OPENING_HOUR_REPORT,
    ORGANIC_GROWTH_DISCREPANCY_REPORT,
    PAX_HISTORICAL_REPORT,
    SHOP_SIZE_CHANGES_REPORT,
    SHOP_SIZE_DISCREPANCY_REPORT
} from './report-type.constants';

export const REPORT_CONFIGURATION_FORM_SECTIONS: ReportFormSection[] = [
    {
        name: LOCATION_HISTORICAL_REPORT,
        fields: [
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
    },
    {
        name: LOCATION_OPENING_HOUR_REPORT,
        fields: [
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
            }
        ]
    },
    {
        name: COMPANY_HISTORICAL_REPORT,
        fields: [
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
    },
    {
        name: PAX_HISTORICAL_REPORT,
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
    },
    {
        name: SHOP_SIZE_CHANGES_REPORT,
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
    },
    {
        name: SHOP_SIZE_DISCREPANCY_REPORT,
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
    },
    {
        name: ORGANIC_GROWTH_DISCREPANCY_REPORT,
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
    }
];

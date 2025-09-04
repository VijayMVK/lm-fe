import { LocationAddEditFormField } from 'app/location-management/utils/models/form-field.model';
import { LocationFormSection } from '../models/form-section.model';

export const MIS_STORE_CODE_FIELD: LocationAddEditFormField = {
    label: 'MIS Store Code',
    field: 'locationMisCode',
    formControlName: 'locationMisCode',
    inputType: 'text',
    alwaysHidden: true,
    alwaysDisabled: true
};

export const MIS_COUNTRY_CODE: LocationAddEditFormField = {
    label: 'MIS Country Code',
    field: 'countryMisCode',
    formControlName: 'countryMisCode',
    inputType: 'text',
    alwaysHidden: true,
    alwaysDisabled: true
};

export const MIS_BRANCH_CODE: LocationAddEditFormField = {
    label: 'MIS Branch Code',
    field: 'branchMisCode',
    formControlName: 'branchMisCode',
    inputType: 'text',
    alwaysHidden: true,
    alwaysDisabled: true
};

export const MIS_BACKOFFICE_CODE: LocationAddEditFormField = {
    label: 'MIS BackOffice Code',
    field: 'backofficeMisCode',
    formControlName: 'backofficeMisCode',
    inputType: 'text',
    alwaysHidden: true,
    alwaysDisabled: true
};

export const LOCATION_REPORTING_ATTRIBUTES_SECTION: LocationFormSection = {
    name: 'Reporting Attributes',
    fields: [
        {
            label: 'WSRL1',
            field: 'wsrl1',
            formControlName: 'wsrl1',
            inputType: 'text',
        },
        {
            label: 'WSRL2',
            field: 'wsrl2',
            formControlName: 'wsrl2',
            inputType: 'text',
        },
        {
            label: 'WSRL3',
            field: 'wsrl3',
            formControlName: 'wsrl3',
            saveType: 'object',
            inputType: 'wsrl3',
            subFields: [
                {
                    field: 'wsrl3Main',
                    formControlName: 'wsrl3Main',
                    inputType: 'text',
                    fieldContainer: 'wsrl3',
                    alwaysDisabled: true,
                },
                {
                    label: 'WSRL3_1',
                    field: 'wsrl3_1',
                    formControlName: 'wsrl3_1',
                    validators: ['wsrl31ConditionalRequired'],
                    mandatory: 'isWsrl31Mandatory',
                    inputType: 'text',
                    fieldContainer: 'wsrl3'
                },
                {
                    label: 'WSRL3_2',
                    field: 'wsrl3_2',
                    formControlName: 'wsrl3_2',
                    inputType: 'text',
                    fieldContainer: 'wsrl3'
                },
                {
                    label: 'WSRL3_3',
                    field: 'wsrl3_3',
                    formControlName: 'wsrl3_3',
                    inputType: 'text',
                    fieldContainer: 'wsrl3'
                }
            ]
        },
        {
            label: 'Operations Grouping',
            field: 'operationsGrouping',
            formControlName: 'operationsGrouping',
            inputType: 'text',
        },
        {
            label: 'Reporting Active Status',
            field: 'reportingActiveStatus',
            formControlName: 'reportingActiveStatus',
            inputType: 'dropdown',
            options: 'reportingActiveStatuses',
        },
        {
            label: 'Contract End Date',
            field: 'contractEndDate',
            formControlName: 'contractEndDate',
            inputType: 'date',
        },
        {
            label: 'Franchise',
            field: 'isFranchise',
            labelToDisplay: 'label',
            formControlName: 'isFranchise',
            inputType: 'radio',
            defaultValue: false,
            options: 'yesNoRadioOptions',
            parentField: 'businessType',
            tooltip: 'Wether or not the location is also a distribution center.'
        },
        MIS_STORE_CODE_FIELD,
        MIS_COUNTRY_CODE,
        MIS_BRANCH_CODE,
        MIS_BACKOFFICE_CODE,
        {
            label: 'Reporting Attribute 2',
            field: 'reportingAttribute2',
            formControlName: 'reportingAttribute2',
            inputType: 'text',
            visibleIf: 'isReportingAttributeVisible'
        },
        {
            label: 'Reporting Attribute 3',
            field: 'reportingAttribute3',
            formControlName: 'reportingAttribute3',
            inputType: 'text',
            visibleIf: 'isReportingAttributeVisible'
        },
        {
            label: 'Reporting Attribute 4',
            field: 'reportingAttribute4',
            formControlName: 'reportingAttribute4',
            inputType: 'text',
            visibleIf: 'isReportingAttributeVisible'
        },
        {
            label: 'Reporting Attribute 5',
            field: 'reportingAttribute5',
            formControlName: 'reportingAttribute5',
            inputType: 'text',
            visibleIf: 'isReportingAttributeVisible'
        }
    ],
    errorFields: [
    'wsrl1',
    'wsrl2',
    'wsrl3',
    'operationsGrouping',
    'reportingActiveStatus',
    'contractEndDate',
    'isFranchise',
    'locationMisCode',
    'countryMisCode',
    'branchMisCode',
    'backofficeMisCode',
    'reportingAttribute2',
    'reportingAttribute3',
    'reportingAttribute4',
    'reportingAttribute5'
    ]
};
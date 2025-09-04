import { CompanyFormSection } from "./models/form-section.model";
import { USER_ROLE_TYPES } from './constants/user-types.constants';

export const COMPANY_MANAGEMENT_ADD_EDIT_FORM_SECTIONS: CompanyFormSection[] = [
    {
        name: 'General Information',
        fields: [
            {
                label: 'Company Name (Description)',
                field: 'name',
                formControlName: 'name',
                inputType: 'text',
                nesting: 'generalInformation',
                validators: ['required', 'minLength', 10, 'maxLength', 100],
                mandatory: true,
                tooltip: 'The reporting name of the company.'
            },
            {
                label: 'Code',
                field: 'code',
                formControlName: 'code',
                inputType: 'text',
                nesting: 'generalInformation',
                validators: ['required', 'maxLength', 10, 'noSpace'],
                mandatory: true,
                tooltip: 'The reporting company\'s code.'
            },
            {
                label: 'Company Legal Name',
                field: 'companyLegalName',
                formControlName: 'companyLegalName',
                inputType: 'text',
                nesting: 'addressOrganisation',
                validators: ['required', 'maxLength', 100],
                mandatory: true,
                tooltip: 'The company legal name.'
            },
            {
                label: 'Group',
                field: 'group',
                formControlName: 'group',
                inputType: 'dropdown',
                options: 'groups',
                nesting: 'generalInformation',
                validators: ['required'],
                editableInFinalStatus: true,
                mandatory: true,
                hideHistory: true,
                tooltip: 'The Avolta group name.'
            },
            {
                label: 'Company Legal Representative',
                field: 'companyLegalRepresentative',
                formControlName: 'companyLegalRepresentative',
                inputType: 'text',
                nesting: 'addressOrganisation',
                validators: ['maxLength', 100],
                editableInFinalStatus: true,
                tooltip: 'The company legal representative.'
            },
            {
                label: 'Company Register Number',
                field: 'companyRegisterNumber',
                formControlName: 'companyRegisterNumber',
                inputType: 'text',
                nesting: 'addressOrganisation',
                validators: ['maxLength', 100, 'noSpace'],
                tooltip: 'The company register number.'
            },
            {
                label: 'Tax Number',
                field: 'taxNumber',
                formControlName: 'taxNumber',
                inputType: 'text',
                nesting: 'addressOrganisation',
                validators: ['required', 'maxLength', 100],
                mandatory: true,
                tooltip: 'The tax number of the company.'
            },
            {
                label: 'SAP Code',
                field: 'sapCode',
                formControlName: 'sapCode',
                inputType: 'text',
                nesting: 'generalInformation',
                validators: ['required', 'maxLength', 10, 'noSpace'],
                mandatory: true,
                tooltip: 'The SAP company code.'
            },
            {
                label: 'CFIN Code',
                field: 'hfmCode',
                formControlName: 'hfmCode',
                inputType: 'text',
                nesting: 'generalInformation',
                validators: ['required', 'maxLength', 50, 'noSpace'],
                mandatory: true,
                tooltip: 'The Central Finance code.'
            },
            {
                label: 'Company Type',
                field: 'companyType',
                formControlName: 'companyType',
                inputType: 'dropdown',
                options: 'companyTypes',
                nesting: 'generalInformation',
                validators: ['required'],
                mandatory: true,
                tooltip: 'The company\'s classification.'
            },
            {
                label: 'Company Reporting Currency',
                field: 'currency',
                formControlName: 'currency',
                inputType: 'autocomplete',
                isGrouped: true,
                options: 'generalCurrencies',
                onSearch: 'onFEFilteringSearch',
                onBlur: 'onAutocompleteBlur',
                labelToDisplay: 'label',
                nesting: 'generalInformation',
                validators: ['required'],
                mandatory: true,
                editableInFinalStatus: true,
                tooltip: 'The currency of the company\'s chart of accounts.'
            },
            {
                label: 'Country Reporting Currency',
                field: 'reportingCurrency',
                formControlName: 'reportingCurrency',
                inputType: 'autocomplete',
                isGrouped: true,
                options: 'generalCurrencies',
                onSearch: 'onFEFilteringSearch',
                onBlur: 'onAutocompleteBlur',
                labelToDisplay: 'label',
                nesting: 'generalInformation',
                validators: ['required'],
                mandatory: true,
                editableInFinalStatus: true,
                tooltip: 'The reporting currency of the company.'
            },
            {
                label: 'Included for PAX',
                field: 'isPaxIncluded',
                labelToDisplay: 'label',
                formControlName: 'isPaxIncluded',
                inputType: 'radio',
                options: 'yesNoRadioOptions',
                defaultValue: true,
                validators: ['required'],
                nesting: 'generalInformation',
                mandatory: true,
                visibleFor: [USER_ROLE_TYPES.LM_COMPANY_SUPERVISOR],
                editableInFinalStatus: true,
                tooltip: 'The Company to be included/excluded for PAX data'
            },
            {
                label: 'Equity Company',
                field: 'isEquity',
                labelToDisplay: 'label',
                formControlName: 'isEquity',
                inputType: 'radio',
                options: 'yesNoRadioOptions',
                defaultValue: false,
                validators: ['required'],
                nesting: 'generalInformation',
                mandatory: true,
                editableInFinalStatus: true,
                tooltip: 'If the Company is an Equity Company, it shall be marked Yes.'
            }
        ]
    },
    {
        name: 'Address / Organization',
        fields: [
            {
                label: 'Country',
                field: 'country',
                formControlName: 'country',
                inputType: 'autocomplete',
                isGrouped: true,
                options: 'countries',
                onChange: 'onCountryChange',
                onSearch: 'onFEFilteringSearch',
                onBlur: 'onAutocompleteBlur',
                labelToDisplay: 'label',
                nesting: 'generalInformation',
                validators: ['required'],
                mandatory: true,
                tooltip: 'The country where the company is trading.'
            },
            {
                label: 'Region',
                field: 'region',
                formControlName: 'region',
                inputType: 'autocomplete',
                isGrouped: false,
                options: 'regions',
                onChange: 'onRegionChange',
                onSearch: 'onFEFilteringSearch',
                onBlur: 'onAutocompleteBlur',
                labelToDisplay: 'label',
                nesting: 'generalInformation',
                validators: ['required'],
                parentField: 'country',
                mandatory: true,
                tooltip: 'The region where the company is trading.'
            },
            {
                label: 'Sub Region',
                field: 'subregion',
                formControlName: 'subregion',
                inputType: 'autocomplete',
                isGrouped: false,
                options: 'subregions',
                onSearch: 'onFEFilteringSearch',
                onBlur: 'onAutocompleteBlur',
                labelToDisplay: 'label',
                nesting: 'generalInformation',
                parentField: 'region',
                validators: ['required'],
                mandatory: true,
                tooltip: 'The subregion where the company is trading.'
            },
            {
                label: 'Division',
                field: 'division',
                formControlName: 'division',
                inputType: 'dropdown',
                options: 'divisions',
                labelToDisplay: 'label',
                nesting: 'generalInformation',
                validators: ['required'],
                mandatory: true,
                tooltip: 'The division that the company belongs to.'
            },
            {
                label: 'Cluster',
                field: 'cluster',
                formControlName: 'cluster',
                inputType: 'dropdown',
                options: 'clusters',
                labelToDisplay: 'label',
                nesting: 'generalInformation',
                validators: ['required'],
                mandatory: true,
                tooltip: 'The cluster that the company belongs to.'
            },
            {
                label: 'Address',
                field: 'address',
                formControlName: 'address',
                inputType: 'text',
                nesting: 'addressOrganisation',
                validators: ['maxLength', 250],
                editableInFinalStatus: true,
                tooltip: 'The company\'s complete address.'
            },
            {
                label: 'Post Code / Zip Code',
                field: 'postCode',
                formControlName: 'postCode',
                inputType: 'text',
                nesting: 'addressOrganisation',
                validators: ['maxLength', 50],
                editableInFinalStatus: true,
                tooltip: 'The company\'s postal / zip code.'
            },
            {
                label: 'Contact Phone Number',
                field: 'contactPhoneNumber',
                formControlName: 'contactPhoneNumber',
                inputType: 'phone-input',
                nesting: 'addressOrganisation',
                onChange: 'onPhoneNumberUpdate',
                validators: ['phoneFormat'],
                parentField: 'country',
                editableInFinalStatus: true,
                tooltip: 'The company\'s official phone number.'
            },
            {
                label: 'Contact Email',
                field: 'contactEmail',
                formControlName: 'contactEmail',
                inputType: 'text',
                nesting: 'addressOrganisation',
                validators: ['emailFormat', 'maxLength', 50, 'noSpace'],
                editableInFinalStatus: true,
                tooltip: 'The company\'s official email address.'
            }
        ]
    }
];

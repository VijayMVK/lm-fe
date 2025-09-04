import { LocationFormSection } from '../models/form-section.model';
import { TOTAL_OPERATIONAL_SPACE_MANDATORY_BY_BUSINESS_TYPE } from '../location-management-mandatory-by-business-type-constants/total-operational-space-mandatory-by-business-type.constants';

export const LOCATION_CHARACTERISTICS_SECTION: LocationFormSection = {
    name: 'Location Characteristics',
    fields: [
        {
            label: 'Address',
            field: 'address',
            formControlName: 'address',
            inputType: 'text',
            validators: ['maxLength', 250],
            hasHistory: true,
            tooltip: 'The location\'s complete address.'
        },
        {
            label: 'Post Code / Zip Code',
            field: 'postCode',
            formControlName: 'postCode',
            inputType: 'text',
            validators: ['alphanumericMinusAndSpace', 'maxLength', 50],
            hasHistory: true,
            tooltip: 'The location\'s postal code.'
        },
        {
            label: 'Contact Number',
            field: 'contactNumber',
            formControlName: 'contactNumber',
            inputType: 'phone-input',
            hasHistory: true,
            parentField: 'country',
            onChange: 'onPhoneNumberUpdate',
            validators: ['phoneFormat'],
            tooltip: 'The location\'s official phone number.'
        },
        {
            label: 'Contact E-mail',
            field: 'contactEmail',
            formControlName: 'contactEmail',
            inputType: 'text',
            validators: ['emailFormat', 'maxLength', 50, 'noSpace'],
            hasHistory: true,
            tooltip: 'The location\'s official email address.'
        },
        {
            label: 'GPS Information',
            field: 'gpsInformation',
            formControlName: 'gpsInformation',
            saveType: 'object',
            inputType: 'gps-information',
            tooltip: 'GPS Information as latitude, longitude (e.g., "40.748817,-73.985428")',
            subFields: [
                {
                    label: 'Latitude',
                    field: 'gpsLat',
                    formControlName: 'gpsLat',
                    inputType: 'number',
                    numberOfDigits: 6,
                    fieldContainer: 'gpsInformation',
                    validators: ['min', -90, 'max', 90]
                },
                {
                    label: 'Longitude',
                    field: 'gpsLong',
                    formControlName: 'gpsLong',
                    inputType: 'number',
                    numberOfDigits: 6,
                    fieldContainer: 'gpsInformation',
                    validators: ['min', -180, 'max', 180]
                }],
        },
        {
            label: 'Shop Size (Sqm)',
            field: 'shopSize',
            formControlName: 'shopSize',
            saveType: 'object',
            inputType: 'shop-size-input',
            hasHistory: true,
            tooltip: 'The shop\'s total area in square meters.',
            subFields: [
                {
                    label: 'Location Size - Total Space (m<sup>2</sup>)',
                    field: 'totalSqm',
                    formControlName: 'totalSqm',
                    fieldContainer: 'shopSize',
                    inputType: 'label',
                    numberOfDigits: 2,
                },
                {
                    label: 'Total Operational Space (m<sup>2</sup>)',
                    field: 'totalCommercialSpace',
                    fieldContainer: 'shopSize',
                    formControlName: 'totalCommercialSpace',
                    inputType: 'dialogInput',
                    readonly: true,
                    numberOfDigits: 2,
                    hasHistory: true,
                    validators: ['mandatoryByBusinessType'],
                    preventNegativeValue: true,
                    mandatoryByBusinessType: TOTAL_OPERATIONAL_SPACE_MANDATORY_BY_BUSINESS_TYPE,
                },
                {
                    label: 'Total Contractual Space (m<sup>2</sup>)',
                    field: 'totalContractualSpace',
                    fieldContainer: 'shopSize',
                    formControlName: 'totalContractualSpace',
                    preventNegativeValue: true,
                    inputType: 'number',
                    numberOfDigits: 2,
                    hasHistory: true,
                }
            ]
        }
    ],
    errorFields: [
        'address',
        'postCode',
        'contactNumber',
        'contactEmail',
        'gpsInformation',
        'shopSize'
    ]
};
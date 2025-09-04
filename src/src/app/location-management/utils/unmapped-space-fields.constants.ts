import { ILocationSizeRightPanelField } from 'app/location-management/utils/models/form-field.model';

export const UNMAPPED_SPACE_FIELDS: ILocationSizeRightPanelField[] = [
    {
        fieldLabel: 'Balancing Number',
        field: 'unmappedSpace',
        displayedField: 'unmappedSpaceDisplayed',
        reasonField: 'unmappedSpaceReason',
        rgbValue: '#939393',
        onFocus: 'getUnmappedSpaceReasons',
        onBlur: 'onAutocompleteBlur',
        hasStringOptions: true
    }
];

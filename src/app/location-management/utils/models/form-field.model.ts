import { UntypedFormArray, UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import { IMandatoryByBusinessType } from '../../models/mandatory-by-business-type.model';

export interface IFormField {
    field?: string;
    readonlyField?: string;
    readonly?: string | boolean | { ROLE_PROCUREMENT: boolean; ROLE_MASTERDATA: boolean };
    labelToDisplay?: string;
    editableField?: string;
    loadedField?: string;
    proposedField?: string;
    proposedType?: string;
    isObject?: boolean;
    isArray?: boolean;
    isInteger?: boolean;
    isGreaterThanZero?: boolean;
    editable?: any;
    tooltip?: string;
    fieldLabel?: string;
    type?: string;
    editType?: string;
    placeholder?: string;
    pattern?: string;
    options?: string;
    labelComposition?: string[];
    onFocus?: string;
    onSelect?: string;
    onChange?: string;
    onBlur?: string;
    displayOnCondition?: string;
    required?: boolean;
    maxLength?: number;
    moreThanEightDigits?: boolean;
    requestParams?: string;
    hideClearButton?: boolean;
    variableInputType?: boolean;
    editableForLocalRequester?: string[];
    editableForGlobalRequester?: string[];
    additionalActionWhenSubscribing?: string;
    displayedField?: string;
    focused?: boolean;
}

export class CompanyAddEditFormField implements IFormField {
    constructor(
        public field?: string,
        public label?: string,
        public labelToDisplay?: string,
        public formControlName?: string,
        public labelComposition?: string[],
        public inputType?: string,
        public isGrouped?: boolean,
        public hideHistory?: boolean,
        public options?: string,
        public autocompleteOptions?: string,
        public table?: string,
        public tableCols?: string,
        public nesting?: string,
        public contentTypeField?: string,
        public filenameField?: string,
        public fileValue?: string,
        public subNesting?: string,
        public subFields?: CompanyAddEditFormField[],
        public displayColumns?: string[],
        public visibleFor?: string[],
        public editable?: string[],
        public mandatory?: boolean | string,
        public onChange?: string,
        public onSearch?: string,
        public onBlur?: string,
        public formControl?: UntypedFormControl | UntypedFormArray | UntypedFormGroup,
        public validators?: any[],
        public groupValidators?: any[],
        public saveType?: string,
        public parentField?: string,
        public alwaysDisabled?: boolean,
        public variableInputType?: boolean,
        public valueHasChanged?: boolean,
        public editableInFinalStatus?: boolean | string,
        public fieldContainer?: string,
        public defaultValue?: any,
        public tooltip?: string
    ) { }

}

export class LocationAddEditFormField implements IFormField {
    constructor(
        public field?: string,
        public label?: string,
        public labelToDisplay?: string,
        public formControlName?: string,
        public labelComposition?: string[],
        public inputType?: string,
        public isGrouped?: boolean,
        public options?: string,
        public autocompleteOptions?: string,
        public table?: string,
        public tableCols?: string,
        public nesting?: string,
        public contentTypeField?: string,
        public filenameField?: string,
        public fileValue?: string,
        public subNesting?: string,
        public subFields?: LocationAddEditFormField[],
        public displayColumns?: string[],
        public visibleFor?: string[],
        public visibleIf?: string,
        public mandatory?: boolean | string,
        public onChange?: string,
        public onSearch?: string,
        public onBlur?: string,
        public formControl?: UntypedFormControl | UntypedFormArray | UntypedFormGroup,
        public validators?: any[],
        public groupValidators?: any[],
        public saveType?: string,
        public parentField?: string,
        public alwaysDisabled?: boolean,
        public variableInputType?: boolean,
        public fieldContainer?: string,
        public onScrollToEnd?: string,
        public dateFilterMethod?: string,
        public hasHistory?: boolean,
        public defaultValue?: any,
        public tooltip?: string,
        public hasBEFiltering?: boolean,
        public hasStringOptions?: boolean,
        public bindValue?: string,
        public readonly?: boolean,
        public valueMustBeUppercase?: boolean,
        public isDisplayedInView?: boolean,
        public onFocus?: string,
        public prefix?: string,
        public prefixTooltip?: string,
        public suffix?: string,
        public suffixTooltip?: string,
        public hint?: string,
        public inputTooltip?: string,
        public maxSizeTypeLimit?: number,
        public mandatoryByBusinessType?: IMandatoryByBusinessType[],
        public alwaysHidden?: boolean,
        public extendedTooltip?: boolean,
        public preventNegativeValue?: boolean,
        public numberOfDigits?: number,
        public hasRecommendation?: boolean,
        public warning?: string
    ) {}
}

export class ILocationSizeRightPanelField implements IFormField {
    constructor(
        public field?: string,
        public fieldLabel?: string,
        public rgbValue?: string,
        public displayedField?: string,
        public reasonField?: string,
        public focused?: boolean,
        public onFocus?: string,
        public onBlur?: string,
        public hasStringOptions?: boolean
    ) {}
}

export class CountryFormField implements IFormField {
    constructor(
        public field?: string,
        public label?: string,
        public bindValue?: string,
        public labelToDisplay?: string,
        public formControlName?: string,
        public labelComposition?: string[],
        public inputType?: string,
        public saveType?: string,
        public options?: string,
        public nesting?: string,
        public mandatory?: boolean | string,
        public onChange?: string,
        public onSearch?: string,
        public onBlur?: string,
        public formControl?: UntypedFormControl | UntypedFormArray | UntypedFormGroup,
        public validators?: any[],
        public defaultValue?: any,
        public tooltip?: string,
        public disabledIfEntityExistent?: boolean
    ) { }
}
export class CityFormField implements IFormField {
    constructor(
        public field?: string,
        public label?: string,
        public bindValue?: string,
        public labelToDisplay?: string,
        public formControlName?: string,
        public labelComposition?: string[],
        public inputType?: string,
        public saveType?: string,
        public options?: string,
        public nesting?: string,
        public mandatory?: boolean | string,
        public onChange?: string,
        public onSearch?: string,
        public onBlur?: string,
        public formControl?: UntypedFormControl | UntypedFormArray | UntypedFormGroup,
        public validators?: any[],
        public defaultValue?: any,
        public tooltip?: string,
        public disabledIfEntityExistent?: boolean
    ) { }
}

export class TransitLocationFormField implements IFormField {
    constructor(
        public field?: string,
        public label?: string,
        public bindValue?: string,
        public labelToDisplay?: string,
        public formControlName?: string,
        public labelComposition?: string[],
        public inputType?: string,
        public saveType?: string,
        public options?: string,
        public nesting?: string,
        public mandatory?: boolean | string,
        public onChange?: string,
        public onSearch?: string,
        public onBlur?: string,
        public formControl?: UntypedFormControl | UntypedFormArray | UntypedFormGroup,
        public validators?: any[],
        public defaultValue?: any,
        public tooltip?: string,
        public disabledIfEntityExistent?: boolean,
        public multipleInputName?: string,
        public onSelectAll?: string,
        public allOptionsSelected?: string,
        public isOptionSelected?: string,
        public initiallyDisabled?: boolean,
        public simpleLabel?: string,
        public inputLabel?: string,
        public onPushToFormArray?: string,
        public maxLength?: number
    ) {}
}

export class OperationFormField implements IFormField {
    constructor(
        public field?: string,
        public label?: string,
        public bindValue?: string,
        public labelToDisplay?: string,
        public formControlName?: string,
        public labelComposition?: string[],
        public inputType?: string,
        public saveType?: string,
        public options?: string,
        public nesting?: string,
        public mandatory?: boolean | string,
        public onChange?: string,
        public onSearch?: string,
        public onBlur?: string,
        public formControl?: UntypedFormControl | UntypedFormArray | UntypedFormGroup,
        public validators?: any[],
        public defaultValue?: any,
        public tooltip?: string,
        public disabledIfEntityExistent?: boolean,
        public multipleInputName?: string,
        public onSelectAll?: string,
        public allOptionsSelected?: string,
        public isOptionSelected?: string,
        public initiallyDisabled?: boolean,
        public simpleLabel?: string,
        public inputLabel?: string,
        public onPushToFormArray?: string
    ) { }
}

export class BranchFormField implements IFormField {
    constructor(
        public field?: string,
        public label?: string,
        public bindValue?: string,
        public labelToDisplay?: string,
        public formControlName?: string,
        public labelComposition?: string[],
        public inputType?: string,
        public saveType?: string,
        public options?: string,
        public nesting?: string,
        public mandatory?: boolean | string,
        public onChange?: string,
        public onSearch?: string,
        public onBlur?: string,
        public formControl?: UntypedFormControl | UntypedFormArray | UntypedFormGroup,
        public validators?: any[],
        public defaultValue?: any,
        public tooltip?: string,
        public disabledIfEntityExistent?: boolean,
        public parentField?: string,
        public subFields?: BranchFormField[]
    ) { }
}

export class BackOfficeFormField implements IFormField {
    constructor(
        public field?: string,
        public label?: string,
        public bindValue?: string,
        public labelToDisplay?: string,
        public formControlName?: string,
        public labelComposition?: string[],
        public inputType?: string,
        public saveType?: string,
        public options?: string,
        public nesting?: string,
        public mandatory?: boolean | string,
        public onChange?: string,
        public onSearch?: string,
        public onBlur?: string,
        public formControl?: UntypedFormControl | UntypedFormArray | UntypedFormGroup,
        public validators?: any[],
        public defaultValue?: any,
        public tooltip?: string,
        public parentField?: string,
        public disabledIfEntityExistent?: boolean,
        public subFields?: BackOfficeFormField[],
        public initiallyDisabled?: boolean
    ) { }
}
export class ReportConfigurationFormField implements IFormField {
    constructor(
        public field?: string,
        public label?: string,
        public labelToDisplay?: string,
        public formControlName?: string,
        public formControl?: any,
        public inputType?: string,
        public options?: string,
        public mandatory?: boolean | string,
        public onChange?: string,
        public optionSelected?: string,
        public allOptionSelected?: string,
        public onSearch?: string,
        public onBlur?: string,
        public parentField?: string,
        public alwaysDisabled?: boolean,
        public dateFilterMethod?: string,
        public defaultValue?: any,
        public minField?: string,
        public maxField?: string,
        public readonly?: boolean
    ) {}
}
import { LocationAddEditFormField } from 'app/location-management/utils/models/form-field.model';
import { IRowError } from 'app/location-management/utils/models/row-error.model';
import { ILocationDetails } from "./location-details.model";
import { UntypedFormGroup } from "@angular/forms";

export interface IShopSize {
    totalCommercialSpace?: number;
    totalContractualSpace?: number;
    totalSqm?: number;
}

export interface ILocationOperationalSize {
    locationId?: number;
    totalOperationalSpace?: number;
    effectiveDate?: string | Date;
    effectiveMonth?: string | Date;
    lastModifiedBy?: string;
    lastModifiedDate?: string | Date;
}

export interface ITotalOperationDialog {
    field?: LocationAddEditFormField,
    requestData?: ILocationDetails,
    addEditForm?: UntypedFormGroup,
    formErrors?: IRowError[],
    unitOfMeasure?: string,
    isLocationExistent?: boolean
}

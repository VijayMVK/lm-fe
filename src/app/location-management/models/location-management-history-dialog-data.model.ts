import { LocationAddEditFormField } from 'app/location-management/utils/models/form-field.model';

export interface ILocationHistoryDialogData {
    selectedField: LocationAddEditFormField,
    locationId: number,
    unitOfMeasure: string,
}
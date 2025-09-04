import { ILookup } from './lookup.model';
import { LocationAddEditFormField } from 'app/location-management/utils/models/form-field.model';

export interface ITooltipDialogData {
    tooltips?: ILookup[];
    field?: LocationAddEditFormField;
}
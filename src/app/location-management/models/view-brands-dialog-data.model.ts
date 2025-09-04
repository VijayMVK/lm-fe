import { LocationAddEditFormField } from 'app/location-management/utils/models/form-field.model';

export interface IViewBrandsDialogData {
    field: LocationAddEditFormField;
    brandIds: number[];
};


export enum viewBrandsField {
    multiBrand = 'multiBrand',
    fbMultiBrand = 'fbMultiBrand'
}
import { ICategory } from 'app/location-management/utils/models/category.model';

export interface ILocationSqmCategory {
    id?: number;
    category?: ICategory;
    area?: number;
    displayedArea?: number;
    focused?: boolean;
}

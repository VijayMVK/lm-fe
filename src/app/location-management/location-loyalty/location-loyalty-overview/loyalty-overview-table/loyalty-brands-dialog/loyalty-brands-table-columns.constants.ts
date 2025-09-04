import {IGridColumn} from 'app/location-management/utils/models/grid-column.model';

export const BRANDS_TABLE_COLUMNS: IGridColumn[] = [
    {
        header: 'Brand Code',
        field: 'code',
        type: 'string',
        reorderable: true
    },
    {
        header: 'Brand Name',
        field: 'name',
        type: 'string',
        reorderable: true
    }
];
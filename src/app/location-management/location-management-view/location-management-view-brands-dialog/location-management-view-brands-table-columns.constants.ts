import {IGridColumn} from 'app/location-management/utils/models/grid-column.model';

export const MULTI_BRAND_TABLE_COLUMNS: IGridColumn[] = [
    {
        header: 'Brand Code',
        field: 'code',
        type: 'string',
        reorderable: true
    },
    {
        header: 'Brand Description',
        field: 'description',
        type: 'string',
        reorderable: true
    }
];

export const FB_MULTI_BRAND_TABLE_COLUMNS: IGridColumn[] = [
    {
        header: 'Brand Code',
        field: 'code',
        type: 'string',
        reorderable: true
    },
];

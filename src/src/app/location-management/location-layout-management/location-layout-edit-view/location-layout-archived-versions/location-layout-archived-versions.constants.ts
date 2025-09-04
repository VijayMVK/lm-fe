import {IGridColumn} from 'app/location-management/utils/models/grid-column.model';

export const LOCATION_LAYOUT_ARCHIVED_VERSIONS_COLUMNS: IGridColumn[] = [
    {
        header: 'Version Name',
        field: 'name',
        sortable: true,
        sortField: 'name',
        filterField: 'name',
        filterType: 'text',
        type: 'string',
        columnSize: 140,
        reorderable: true,
        resizable: true
    },
    {
        header: 'Start Date',
        field: 'startDate',
        sortable: true,
        sortField: 'startDate',
        filterField: 'startDate',
        filterType: 'date',
        type: 'date',
        columnSize: 180,
        reorderable: true,
        resizable: true
    },
    {
        header: 'End Date',
        field: 'endDate',
        sortable: true,
        sortField: 'endDate',
        filterField: 'endDate',
        filterType: 'date',
        type: 'date',
        columnSize: 180,
        reorderable: true,
        resizable: true
    },
    {
        header: 'Created By',
        field: 'createdBy',
        sortable: true,
        sortField: 'createdBy',
        filterField: 'createdBy',
        filterType: 'text',
        type: 'string',
        columnSize: 140,
        reorderable: true,
        resizable: true
    },
    {
        header: 'Created On',
        field: 'createdDate',
        sortable: true,
        sortField: 'createdDate',
        filterField: 'createdOn',
        filterType: 'date',
        type: 'date',
        columnSize: 180,
        reorderable: true,
        resizable: true
    },
    {
        header: 'Last Updated By',
        field: 'lastModifiedBy',
        sortable: true,
        sortField: 'lastModifiedBy',
        filterField: 'lastUpdatedBy',
        filterType: 'text',
        type: 'string',
        columnSize: 140,
        reorderable: true,
        resizable: true
    },
    {
        header: 'Last Updated On',
        field: 'lastModifiedDate',
        sortable: true,
        sortField: 'lastModifiedDate',
        filterField: 'lastUpdatedOn',
        filterType: 'date',
        type: 'date',
        columnSize: 80,
        reorderable: true,
        resizable: true
    },
    {
        header: '',
        field: 'buttons',
        type: 'buttons',
        columnSize: 80,
        resizable: true,
        reorderable: true
    }
];

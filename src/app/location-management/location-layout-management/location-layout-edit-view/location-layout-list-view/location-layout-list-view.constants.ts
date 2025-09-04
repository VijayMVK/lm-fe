import {IGridColumn} from 'app/location-management/utils/models/grid-column.model';

export const FILES_ALL_COLUMNS: IGridColumn[] = [
    {
        header: '',
        field: 'checkbox',
        columnSize: 45,
        type: 'checkbox',
        frozen: true
    },
    {
        header: '',
        field: 'pendingDeletion',
        type: 'deletion',
        columnSize: 40,
        frozen: true
    },
    {
        header: '',
        field: 'buttons',
        type: 'actions',
        columnSize: 40,
        frozen: true
    },
    {
        header: 'ID',
        field: 'id',
        sortable: true,
        sortField: 'id',
        filterField: 'id',
        filterType: 'text',
        type: 'string',
        columnSize: 160,
        reorderable: true
    },
    {
        header: 'File Name',
        field: 'name',
        sortable: true,
        sortField: 'name',
        filterField: 'name',
        filterType: 'text',
        type: 'string',
        columnSize: 130,
        reorderable: true
    },
    {
        header: 'File Description',
        field: 'fileDescription',
        sortable: true,
        sortField: 'fileDescription',
        filterField: 'fileDescription',
        filterType: 'text',
        type: 'string',
        columnSize: 130,
        reorderable: true
    },
    {
        header: 'File Extension',
        field: 'fileExtension',
        sortable: true,
        sortField: 'fileExtension',
        filterField: 'fileExtension',
        filterType: 'text',
        type: 'string',
        columnSize: 130,
        reorderable: true
    },
    {
        header: 'File Type',
        field: 'fileType',
        sortable: true,
        sortField: 'fileType',
        filterField: 'fileType',
        filterType: 'text',
        type: 'string',
        columnSize: 130,
        reorderable: true
    },
    {
        header: 'File Size',
        field: 'fileSize',
        sortable: true,
        sortField: 'fileSize',
        filterField: 'fileSize',
        filterType: 'text',
        type: 'fileSize',
        columnSize: 130,
        reorderable: true
    },
    {
        header: 'Pending Deletion Date',
        field: 'pendingDeletionDate',
        sortable: true,
        sortField: 'pendingDeletionDate',
        filterField: 'pendingDeletionDate',
        filterType: 'date',
        type: 'date',
        columnSize: 180,
        reorderable: true
    },
    {
        header: 'Uploaded on',
        field: 'createdDate',
        sortable: true,
        sortField: 'createdDate',
        filterField: 'createdDate',
        filterType: 'date',
        type: 'date',
        columnSize: 180,
        reorderable: true
    },
    {
        header: 'Uploaded by',
        field: 'createdBy',
        sortable: true,
        sortField: 'createdBy',
        filterField: 'createdBy',
        filterType: 'text',
        type: 'string',
        columnSize: 130,
        reorderable: true
    }
];

export const PARTIAL_SUBMITTED_TABLE_COLUMNS = {
    templateColumns: ['row', 'locationName', 'errorList'],
    fields: [
        {
            header: 'Row',
            field: 'row',
            sortable: true
        },
        {
            header: 'Location Name',
            field: 'locationName',
            sortable: true
        },
        {
            header: 'Errors',
            field: 'errorList',
            sortable: false,
            type: 'concatenatedList'
        }
    ]
};

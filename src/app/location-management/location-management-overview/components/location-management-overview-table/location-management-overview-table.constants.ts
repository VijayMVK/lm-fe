import { USER_ROLE_TYPES } from '../../../utils/constants/user-types.constants';
import {IGridColumn} from 'app/location-management/utils/models/grid-column.model';

const CHECKBOX: IGridColumn = {
    header: '',
    field: 'checkbox',
    columnSize: 45,
    type: 'checkbox',
    resizable: true,
    frozen: true,
    hiddenFor: [USER_ROLE_TYPES.LOCATION_SIZE_MANAGER]
};
const BUTTONS: IGridColumn = {
    header: '',
    field: 'buttons',
    type: 'buttons',
    columnSize: 80,
    resizable: true,
    frozen: true
};
const LOCATION_STATUS: IGridColumn = {
    header: 'Location Status',
    field: 'locationStatus',
    sortable: true,
    sortField: 'locationStatus',
    filterField: 'locationStatus',
    filterType: 'multiselect',
    filterOptions: 'locationStatusOptions',
    columnSize: 125,
    showHighlight: true,
    resizable: true,
    frozen: true
};
const GLOBAL_NAME: IGridColumn = {
    header: 'Global Name',
    field: 'globalName',
    sortable: true,
    sortField: 'globalName',
    filterField: 'globalName',
    filterType: 'text',
    type: 'string',
    columnSize: 160,
    resizable: true,
    frozen: true
};
const GLOBAL_SHOP_CODE: IGridColumn = {
    header: 'Global Shop Code',
    field: 'globalCode',
    sortable: true,
    sortField: 'globalCode',
    filterField: 'globalShopCode',
    filterType: 'text',
    type: 'string',
    columnSize: 140,
    reorderable: true,
    resizable: true,
};
const SAP_SITE_CODE: IGridColumn = {
    header: 'Sap Site Code',
    field: 'sapSiteCode',
    sortable: true,
    sortField: 'sapSiteCode',
    filterField: 'sapSiteCode',
    filterType: 'text',
    type: 'string',
    columnSize: 120,
    reorderable: true,
    resizable: true,
};
const CFIN_SITE_CODE: IGridColumn = {
    header: 'CFIN Site Code',
    field: 'hfmCode',
    sortable: true,
    sortField: 'hfmCode',
    filterField: 'hfmShopCode',
    filterType: 'text',
    type: 'string',
    columnSize: 200,
    reorderable: true,
    showUnderscore: true,
    resizable: true
};
const LOCAL_NAME: IGridColumn = {
    header: 'Local Name',
    field: 'localStoreName',
    sortable: true,
    sortField: 'localStoreName',
    filterField: 'localStoreName',
    filterType: 'text',
    type: 'string',
    columnSize: 200,
    reorderable: true,
    resizable: true
};
const LOCAL_SITE_CODE: IGridColumn = {
    header: 'Local Site Code',
    field: 'localShopCode',
    sortable: true,
    sortField: 'localShopCode',
    filterField: 'localShopCode',
    filterType: 'text',
    type: 'string',
    columnSize: 140,
    reorderable: true,
    showUnderscore: true,
    resizable: true,
};
const REGION: IGridColumn = {
    header: 'Region',
    field: 'region',
    sortable: true,
    sortField: 'regionCode',
    filterField: 'region',
    filterType: 'multiselect',
    filterOptions: 'regions',
    type: 'object',
    labelToDisplay: 'label',
    labelComposition: ['code', 'name', 'shortName'],
    columnSize: 200,
    reorderable: true,
    resizable: true
};
const SUBREGION: IGridColumn = {
    header: 'Sub Region',
    field: 'subRegion',
    sortable: true,
    sortField: 'subRegionCode',
    filterField: 'subregion',
    filterType: 'multiselect',
    filterOptions: 'subregions',
    type: 'object',
    labelToDisplay: 'label',
    labelComposition: ['code', 'name', 'shortName'],
    columnSize: 200,
    reorderable: true,
    resizable: true
};
const GROUP: IGridColumn = {
    header: 'Group',
    field: 'groupName',
    sortable: true,
    sortField: 'groupName',
    filterField: 'group',
    filterType: 'text',
    type: 'string',
    showUnderscore: false,
    columnSize: 100,
    resizable: true
};
const COUNTRY: IGridColumn = {
    header: 'Country',
    field: 'country',
    sortable: true,
    sortField: 'country',
    filterField: 'country',
    filterType: 'multiselect',
    filterOptions: 'countryOptions',
    type: 'object',
    labelToDisplay: 'label',
    labelComposition: ['code', 'name'],
    columnSize: 165,
    reorderable: true,
    resizable: true
};
const COMPANY: IGridColumn = {
    header: 'Company',
    field: 'company',
    sortable: true,
    sortField: 'companyCode',
    filterField: 'company',
    filterType: 'multiselect',
    filterOptions: 'companyOptions',
    type: 'object',
    labelToDisplay: 'label',
    labelComposition: ['code', 'name'],
    columnSize: 250,
    reorderable: true,
    resizable: true
};
const TRANSIT_LOCATION_TYPE: IGridColumn = {
    header: 'Transit Location Type',
    field: 'transitLocationType',
    sortable: true,
    sortField: 'transitLocationType',
    filterField: 'transitLocationType',
    filterType: 'text',
    type: 'string',
    columnSize: 200,
    reorderable: true,
    resizable: true
};
const TRANSIT_LOCATION: IGridColumn = {
    header: 'Transit Location',
    field: 'transitLocation',
    sortable: true,
    sortField: 'transitLocation',
    filterField: 'airport',
    filterType: 'text',
    type: 'object',
    labelToDisplay: 'label',
    labelComposition: ['iata', 'name'],
    columnSize: 200,
    reorderable: true,
    resizable: true
};
const OPERATION: IGridColumn = {
    header: 'Operation',
    field: 'operation',
    sortable: true,
    sortField: 'operationName',
    filterField: 'operation',
    filterType: 'text',
    type: 'object',
    labelToDisplay: 'label',
    labelComposition: ['code', 'name'],
    columnSize: 200,
    reorderable: true,
    resizable: true
};
const TERMINAL: IGridColumn = {
    header: 'Terminal',
    field: 'terminal',
    sortable: true,
    sortField: 'terminalName',
    filterField: 'terminal',
    filterType: 'text',
    type: 'object',
    labelToDisplay: 'label',
    labelComposition: ['code', 'name'],
    columnSize: 200,
    reorderable: true,
    resizable: true
};
const TERMINALPASSENGER_TYPE: IGridColumn = {
    header: 'Terminal Passenger Type',
    field: 'terminalPassengerType',
    sortable: true,
    sortField: 'terminalPassengerType',
    filterField: 'terminalPassengerType',
    filterType: 'text',
    type: 'string',
    columnSize: 200,
    reorderable: true,
    resizable: true
};
const BUSINESS_TYPE: IGridColumn = {
    header: 'Business Type',
    field: 'businessType',
    sortable: true,
    sortField: 'businessType',
    filterField: 'businessType',
    filterType: 'text',
    type: 'string',
    showUnderscore: false,
    columnSize: 120,
    resizable: true
};
const LOCATION_TYPE: IGridColumn = {
    header: 'Location Type',
    field: 'locationType',
    sortable: true,
    sortField: 'locationType',
    filterField: 'locationType',
    filterType: 'multiselect',
    type: 'string',
    filterOptions: 'locationTypeOptions',
    columnSize: 140,
    resizable: true,
};
const SALES_TYPE: IGridColumn = {
    header: 'Sales Type',
    field: 'salesType',
    sortable: true,
    sortField: 'salesType',
    filterField: 'salesType',
    filterType: 'text',
    type: 'string',
    columnSize: 200,
    reorderable: true,
    resizable: true
};
const CHANNEL: IGridColumn = {
    header: 'Channel',
    field: 'channel',
    sortable: true,
    sortField: 'channel',
    filterField: 'channel',
    filterType: 'text',
    type: 'string',
    columnSize: 200,
    reorderable: true,
    resizable: true
};
const SHOP_TYPE: IGridColumn = {
    header: 'Shop Type',
    field: 'shopType',
    sortable: true,
    sortField: 'shopType',
    filterField: 'shopType',
    filterType: 'text',
    type: 'string',
    columnSize: 200,
    reorderable: true,
    resizable: true
};
const FINANCIAL_SEGMENT: IGridColumn = {
    header: 'Financial Segment',
    field: 'financialShopType',
    sortable: true,
    sortField: 'financialShopType',
    filterField: 'financialSegment',
    filterType: 'text',
    type: 'string',
    columnSize: 200,
    reorderable: true,
    resizable: true
};
const SERVICE_FORMAT: IGridColumn = {
    header: 'Service Format',
    field: 'serviceFormat',
    sortable: true,
    sortField: 'serviceFormat',
    filterField: 'serviceFormat',
    filterType: 'text',
    type: 'string',
    columnSize: 200,
    reorderable: true,
    resizable: true
};
const KITCHEN_CONCEPT: IGridColumn = {
    header: 'Kitchen Concept',
    field: 'kitchenConcept',
    sortable: true,
    sortField: 'kitchenConcept',
    filterField: 'kitchenConcept',
    filterType: 'text',
    type: 'string',
    columnSize: 200,
    reorderable: true,
    resizable: true
};
const SHOP_BRAND: IGridColumn = {
    header: 'Shop Brand',
    field: 'locationBrand',
    sortable: true,
    sortField: 'locationBrand',
    filterField: 'locationBrand',
    filterType: 'text',
    type: 'string',
    columnSize: 200,
    reorderable: true,
    resizable: true
};
const SHOP_GRADE: IGridColumn = {
    header: 'Shop Grade',
    field: 'shopGrade',
    sortable: true,
    sortField: 'shopGrade',
    filterField: 'shopGrade',
    filterType: 'text',
    type: 'string',
    columnSize: 200,
    reorderable: true,
    resizable: true
};
const TAXATION_TYPE: IGridColumn = {
    header: 'Taxation Type',
    field: 'taxationType',
    sortable: true,
    sortField: 'taxationType',
    filterField: 'taxationType',
    filterType: 'text',
    type: 'string',
    columnSize: 200,
    reorderable: true,
    resizable: true
};
const WSRL1: IGridColumn = {
    header: 'WSRL1',
    field: 'wsrl1',
    sortable: true,
    sortField: 'wsrl1',
    filterField: 'wsrl1',
    filterType: 'text',
    type: 'string',
    columnSize: 200,
    reorderable: true,
    resizable: true
};
const WSRL2: IGridColumn = {
    header: 'WSRL2',
    field: 'wsrl2',
    sortable: true,
    sortField: 'wsrl2',
    filterField: 'wsrl2',
    filterType: 'text',
    type: 'string',
    columnSize: 200,
    reorderable: true,
    resizable: true
};
const WSRL3: IGridColumn = {
    header: 'WSRL3',
    field: 'wsrl3',
    sortable: true,
    sortField: 'wsrl3',
    filterField: 'wsrl3',
    filterType: 'text',
    type: 'string',
    columnSize: 200,
    reorderable: true,
    resizable: true
};
const OPERATION_GROUPING: IGridColumn = {
    header: 'Operations Grouping',
    field: 'operationsGrouping',
    sortable: true,
    sortField: 'operationsGrouping',
    filterField: 'operationsGrouping',
    filterType: 'text',
    type: 'string',
    columnSize: 200,
    reorderable: true,
    resizable: true
};
const LOCAL_STORE_CODE_FB: IGridColumn = {
    header: 'Local Store Code (F&B)',
    field: 'localStoreCodeFB',
    sortable: true,
    sortField: 'localStoreCodeFB',
    filterField: 'localStoreCodeFB',
    filterType: 'text',
    type: 'string',
    columnSize: 200,
    reorderable: true,
    resizable: true
};
const REPORTING_ACTIVE_STATUS: IGridColumn = {
    header: 'Reporting Active Status',
    field: 'reportingActiveStatus',
    sortable: true,
    sortField: 'reportingActiveStatus',
    filterField: 'reportingActiveStatus',
    filterType: 'text',
    type: 'string',
    columnSize: 200,
    reorderable: true,
    resizable: true
};
const REQUEST_STATUS: IGridColumn = {
    header: 'Request Status',
    field: 'requestStatus',
    sortable: true,
    sortField: 'requestStatus',
    type: 'string',
    filterField: 'requestStatus',
    filterType: 'multiselect',
    filterOptions: 'requestStatusOptions',
    columnSize: 110,
    reorderable: true,
    resizable: true
};
const COMPLETE_STATUS: IGridColumn = {
    header: 'Complete Status',
    field: 'shopStatus',
    type: 'string',
    sortable: true,
    sortField: 'shopStatus',
    filterField: 'completeStatus',
    filterType: 'multiselect',
    filterOptions: 'completeStatusOptions',
    columnSize: 100,
    reorderable: true,
    resizable: true
};
const LAST_MODIDIFIED_DATE: IGridColumn = {
    header: 'Last Modified Date',
    field: 'lastModifiedDate',
    sortable: true,
    sortField: 'lastModifiedDate',
    filterField: 'lastModifiedDate',
    filterType: 'dateRange',
    type: 'date',
    columnSize: 170,
    reorderable: true,
    resizable: true
};

const LAST_MODIDIFIED_BY: IGridColumn = {
    header: 'Last Modified By',
    field: 'lastModifiedBy',
    sortable: true,
    sortField: 'lastModifiedBy',
    filterField: 'lastModifiedBy',
    filterType: 'text',
    type: 'string',
    columnSize: 140,
    reorderable: true,
    resizable: true
};

export const LOCATION_MANAGEMENT_ALL_COLUMNS: IGridColumn[] = [
    CHECKBOX,
    BUTTONS,
    LOCATION_STATUS,
    GLOBAL_NAME,
    GLOBAL_SHOP_CODE,
    SAP_SITE_CODE, CFIN_SITE_CODE,
    LOCAL_NAME,
    LOCAL_SITE_CODE,
    REGION,
    SUBREGION,
    GROUP,
    COUNTRY,
    COMPANY,
    TRANSIT_LOCATION_TYPE,
    TRANSIT_LOCATION,
    OPERATION,
    TERMINAL,
    TERMINALPASSENGER_TYPE,
    BUSINESS_TYPE,
    LOCATION_TYPE,
    SALES_TYPE,
    CHANNEL,
    SHOP_TYPE,
    FINANCIAL_SEGMENT,
    SERVICE_FORMAT,
    KITCHEN_CONCEPT,
    SHOP_BRAND,
    SHOP_GRADE,
    TAXATION_TYPE,
    WSRL1,
    WSRL2,
    WSRL3,
    OPERATION_GROUPING,
    LOCAL_STORE_CODE_FB,
    REPORTING_ACTIVE_STATUS,
    REQUEST_STATUS,
    COMPLETE_STATUS,
    LAST_MODIDIFIED_DATE,
    LAST_MODIDIFIED_BY
];
import {IGridColumn} from 'app/location-management/utils/models/grid-column.model';

export interface IPaxByTerminalGridColumn extends IGridColumn {
    uploadedThroughPortal?: boolean;
    isEstimated?: boolean;
}

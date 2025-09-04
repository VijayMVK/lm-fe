import { HttpErrorResponse } from '@angular/common/http';
import { ILayoutVersion } from '../models/layouts-versions.model';
import { HttpLocationCustomError } from '../models/http-location-custom-error.model';

export const ARCHIVE_VERSIONS_NODE_NAME = 'Archive Versions';

export const LAYOUT_STATUS = {
    NOT_APPROVED: 'NOT_APPROVED',
    PENDING_APPROVAL: 'PENDING_APPROVAL',
    APPROVED: 'APPROVED'
};

export async function extractCustomErrorMessageFromBlob(err: HttpErrorResponse): Promise<HttpLocationCustomError> {
    if (!err.error.size) {
        return;
    }
    const error = await err.error.text();
    const customErrorMessage: HttpLocationCustomError = JSON.parse(error);
    return customErrorMessage;
}

export function isLayoutArchived(layoutVersion: ILayoutVersion): boolean {
    return !!layoutVersion && !!layoutVersion.endDate;
}

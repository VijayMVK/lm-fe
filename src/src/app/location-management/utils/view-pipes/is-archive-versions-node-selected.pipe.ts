import { Pipe, PipeTransform } from '@angular/core';
import { ILayoutVersion } from '../../models/layouts-versions.model';
import { ARCHIVE_VERSIONS_NODE_NAME } from '../location-layout-general.constants';

@Pipe({
    name: 'isArchiveVersionsNodeSelected'
})
export class IsArchiveVersionsNodeSelectedPipe implements PipeTransform {
    transform(layoutVersion: ILayoutVersion): boolean {
        return !!layoutVersion && layoutVersion.versionName === ARCHIVE_VERSIONS_NODE_NAME;
    }
}

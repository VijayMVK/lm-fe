import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'isLayoutDetailsValid'
})
export class IsLayoutDetailsValidPipe implements PipeTransform {
    transform(layoutCad: string, versionLayoutStatus: string): boolean {
        return !!layoutCad && !!versionLayoutStatus;
    }
}

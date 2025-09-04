import { Injectable } from '@angular/core';

@Injectable({
    providedIn: 'root'
})
export class LocationManagementTrackByService {
    constructor() {}

    trackById(index, item) {
        return item.id;
    }

    trackByName(index, item) {
        return item.name;
    }

    trackByGroupLetter(index, item) {
        return item.groupLetter;
    }

    trackByField(index, item) {
        return item.field;
    }

    trackByVariousProperties(index, item) {
        if (!item) {
            return;
        }
        if (item.id) {
            return item.id;
        } else if (item.name) {
            return item.name;
        } else {
            return item;
        }
    }
}

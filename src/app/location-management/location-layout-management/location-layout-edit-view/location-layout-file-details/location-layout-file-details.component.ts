import { Component, DestroyRef, EventEmitter, inject, Input, Output, ViewChild } from '@angular/core';
import { ILayoutFile } from 'app/location-management/models/layouts-files.model';
import { BYTES, MEGA_BYTES } from 'app/location-management/utils/file-size.constants';
import { AlertService } from 'app/location-management/utils/services/alert.service';
import { LocationLayoutEditViewService } from '../location-layout-edit-view.service';
import { LocationLayoutEditViewDataService } from '../location-layout-edit-view-data.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NgForm } from '@angular/forms';

@Component({
    selector: 'jhi-location-layout-file-details',
    templateUrl: './location-layout-file-details.component.html',
    styleUrls: ['../../../location-layout.scss']
})
export class LocationLayoutFileDetailsComponent {
    @Input() fileDetails: ILayoutFile;
    @Output() onClose: EventEmitter<boolean> = new EventEmitter();
    @ViewChild('layoutFileForm') layoutFileForm: NgForm;

    BYTES = BYTES;
    MEGA_BYTES = MEGA_BYTES;

    private readonly destroyRef = inject(DestroyRef);

    constructor(
        private readonly alertService: AlertService,
        private readonly locationLayoutEditViewService: LocationLayoutEditViewService,
        private readonly locationLayoutEditViewDataService: LocationLayoutEditViewDataService
    ) {}

    close() {
        this.onClose.emit(true);
    }

    save(): void {
        const body = {
            ...this.fileDetails,
            description: this.fileDetails.fileDescription
        };

        this.locationLayoutEditViewService.updateFile(body)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
            next: (resp) => {
                this.locationLayoutEditViewDataService.setVersionsTreeRefresh();
                this.onSuccess();
            },
            error: (err) => {
                if (err?.error?.message) {
                    this.onError(err.error.message);
                }
            }
        });        
    }

    onSuccess() {
        this.alertService.success(`The file has been successfully updated!`, null, null);
    }

    onError(errorMessage?: string) {
        const message = errorMessage || `The file could not be updated!`;
        this.alertService.error(message, null, null);
    }
}

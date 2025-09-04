import { Component, DestroyRef, inject, Input } from '@angular/core';
import { ILayoutVersion } from 'app/location-management/models/layouts-versions.model';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { LocationLayoutEditViewService } from '../location-layout-edit-view.service';
import { ILayoutFile } from 'app/location-management/models/layouts-files.model';
import { HttpErrorResponse } from '@angular/common/http';
import { AlertService } from 'app/location-management/utils/services/alert.service';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-location-layout-preview',
    templateUrl: './location-layout-preview.component.html',
    styleUrls: ['../../../location-layout.scss']
})
export class LocationLayoutPreviewComponent {
    @Input() set selectedLayout(newSelectedLayout: ILayoutVersion) {
        this.layout = newSelectedLayout;
        this.loadingComplete = false;
        this.getFiles();
    }

    layout: ILayoutVersion;
    layoutFiles: ILayoutFile[];
    selectedFileSource: Uint8Array;
    loadingComplete: boolean;
    fileName: string;
    private readonly destroyRef = inject(DestroyRef);

    constructor(
        public locationLayoutEditViewService: LocationLayoutEditViewService,
        private readonly alertService: AlertService,
        public helperService: HelperService
    ) {}

    private getFiles(): void {
        const params = {
            sort: this.helperService.sort('createdDate', -1, 'id'),
            fileType: 'pdf'
        };
        this.locationLayoutEditViewService
    .getFiles(this.layout.id, params)
    .pipe(takeUntilDestroyed(this.destroyRef))
    .subscribe({
        next: (resp) => {
            this.layoutFiles = resp.body;
            this.preselectFirstFile();
        },
        error: (error: HttpErrorResponse) => {
            if (error?.error?.message) {
                this.alertService.error(error.error.message, null, null);
            }
            this.loadingComplete = true;
        }
    });
    }

    private preselectFirstFile(): void {
        if (!!this.layoutFiles && !!this.layoutFiles.length) {
            this.selectLayoutForPreview(this.layoutFiles[0]);
        } else {
            delete this.selectedFileSource;
            this.loadingComplete = true;
        }
    }

    selectLayoutForPreview(item: ILayoutFile): void {
        delete this.selectedFileSource;
        this.loadingComplete = false;
    
        this.locationLayoutEditViewService.downloadFile(item.id)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
            next: (resp) => {
                const content = resp.body;
                content.arrayBuffer().then(buff => {
                    this.selectedFileSource = new Uint8Array(buff);
                    this.fileName = item.name;
                    this.loadingComplete = true;
                });
            },
            error: (error: HttpErrorResponse) => {
                if (error?.error?.message) {
                    this.alertService.error(error.error.message, null, null);
                }
                this.loadingComplete = true;
            }
        });
    }    
}

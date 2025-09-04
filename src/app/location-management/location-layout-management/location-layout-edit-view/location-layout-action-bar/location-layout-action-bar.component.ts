import { Component, DestroyRef, ElementRef, EventEmitter, inject, Input, OnInit, Output, ViewChild } from '@angular/core';
import { SelectItem } from 'primeng/api';
import { DEFAULT_VIEW_MODE, LOCATION_LAYOUT_VIEW_MODES } from './location-layout-view-mode.constants';
import { LocationLayoutEditViewDataService } from '../location-layout-edit-view-data.service';
import { fromEvent } from 'rxjs';
import { debounceTime, map } from 'rxjs/operators';
import { ILayoutVersion } from 'app/location-management/models/layouts-versions.model';
import { LocationLayoutEditViewService } from '../location-layout-edit-view.service';
import { AlertService } from 'app/location-management/utils/services/alert.service';
import { ILocationDetails } from 'app/location-management/models/location-details.model';
import { ILayoutFile } from 'app/location-management/models/layouts-files.model';
import { LocationLayoutPermissionsService } from 'app/location-management/utils/location-layout-permissions.service';
import { HttpErrorResponse } from '@angular/common/http';

import { ShareLayoutDialogComponent } from '../../location-layout-overview/location-layout-overview-table/share-layout-dialog/share-layout-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import {
    LOCATION_LAYOUT_PERMISSION_DENIED_TOOLTIP,
    SELECTION_INCLUDES_CAD_FILES_TOOLTIP
} from 'app/location-management/utils/location-management-messages.constants';
import { ParsingInProgressService } from 'app/location-management/parsing-in-progress-dialog/parsing-in-progress.service';
import { LAYOUT_CAROUSEL_ITEMS } from 'app/location-management/utils/location-carousel.constants';
import mime from 'mime';
import { extractCustomErrorMessageFromBlob, isLayoutArchived } from 'app/location-management/utils/location-layout-general.constants';
import { LocationLayoutPrintService } from '../location-layout-print.service';
import { IsArchiveVersionsNodeSelectedPipe } from 'app/location-management/utils/view-pipes/is-archive-versions-node-selected.pipe';
import { HttpLocationCustomError } from 'app/location-management/models/http-location-custom-error.model';
import * as fileSaver from 'file-saver';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
@Component({
    selector: 'jhi-location-layout-action-bar',
    templateUrl: './location-layout-action-bar.component.html',
    styleUrls: ['../../../location-layout.scss']
})
export class LocationLayoutActionBarComponent implements OnInit {
    @Input() set layout(layoutValue: ILayoutVersion) {
        this.currentLayout = layoutValue;
        this.currentSearch = null;
    }
    @Input() locationDetails: ILocationDetails;
    @Input() isPageInEditMode: boolean;
    @Input() highlightDetail: boolean;
    @Input() highlightPreview: boolean;

    @Output() viewModeChanged: EventEmitter<string> = new EventEmitter();
    @Output() layoutDetailsOpened: EventEmitter<void> = new EventEmitter();
    @Output() previewOpened: EventEmitter<void> = new EventEmitter();

    @ViewChild('fileInput') fileInput;
    @ViewChild('searchInput') set searchInput(search: ElementRef) {
        this.searchElement = search;
        if (this.searchElement) {
            this.handleSearchInput();
        }
    }
    LOCATION_LAYOUT_PERMISSION_DENIED_TOOLTIP = LOCATION_LAYOUT_PERMISSION_DENIED_TOOLTIP;
    SELECTION_INCLUDES_CAD_FILES_TOOLTIP = SELECTION_INCLUDES_CAD_FILES_TOOLTIP;
    currentSearch: string;
    searchElement: ElementRef<any>;

    viewModeOptions: SelectItem[] = LOCATION_LAYOUT_VIEW_MODES;
    selectedViewMode: string;
    selectedFiles: ILayoutFile[];
    currentLayout: ILayoutVersion;
    private readonly destroyRef = inject(DestroyRef);

    constructor(
        private readonly alertService: AlertService,
        private readonly dialog: MatDialog,
        private readonly locationLayoutEditViewService: LocationLayoutEditViewService,
        private readonly locationLayoutPermissionsService: LocationLayoutPermissionsService,
        public locationLayoutEditViewDataService: LocationLayoutEditViewDataService,
        private readonly parsingInProgressService: ParsingInProgressService,
        private readonly locationLayoutPrintService: LocationLayoutPrintService,
        public isArchiveVersionsNodeSelectedPipe: IsArchiveVersionsNodeSelectedPipe
    ) {}

    ngOnInit() {
        this.setDefaultViewMode();
        this.listenToSelectedFilesChanges();
    }

    markSelectedFiles(): void {
        const body = {
            locationLayoutPackageId: this.getLayoutId(),
            fileIds: this.selectedFiles.map(file => file.id)
        };
        this.locationLayoutEditViewService.markFiles(body)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
            next: () => {
                this.onSuccessMarkForDeletion();
                this.locationLayoutEditViewDataService.setVersionsTreeRefresh();
                this.locationLayoutEditViewDataService.setFilesRefresh();
            },
            error: err => {
                if (err?.error?.message) {
                    this.onErrorMarkForDeletion(err.error.message);
                }
            }
        });        
    }

    shareFiles(): void {
        const body = {
            ids: this.selectedFiles.map(file => file.id),
            isPackageLevel: false
        };

        this.locationLayoutEditViewDataService.dialogRef = this.dialog.open(ShareLayoutDialogComponent, {
            data: body,
            width: '600px',
            autoFocus: false,
            restoreFocus: false
        });
        this.locationLayoutEditViewDataService.dialogRef
            .afterClosed()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(() => (this.locationLayoutEditViewDataService.dialogRef = null));
    }

    exportFiles(): void {
        const params = {
            fileIds: this.selectedFiles.map(file => file.id)
        };
        this.parsingInProgressService.openParsingInProgressDialog(LAYOUT_CAROUSEL_ITEMS);
        this.locationLayoutEditViewService.exportFiles(params)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
            next: (resp) => {
                const blob = new Blob([resp.body], { type: 'octet/stream' });
                const filename = resp.headers.get('filename');
                const downloadFile = fileSaver.saveAs(blob, filename);
                window.open(downloadFile, '_self');
                this.parsingInProgressService.closeParsingInProgressDialog();
            },
            error: (err: HttpErrorResponse) => {
                (async () => {
                    const customErrorMessage: HttpLocationCustomError = await extractCustomErrorMessageFromBlob(err);
                    this.parsingInProgressService.closeParsingInProgressDialog();
                    this.alertService.error(customErrorMessage?.message, null, null);
                })();
            }
        });               
    }

    printFiles(): void {
        this.locationLayoutPrintService.printFiles(this.selectedFiles);
    }

    setDefaultViewMode(): void {
        this.selectedViewMode = DEFAULT_VIEW_MODE;
        this.onViewModeChange();
    }

    onViewModeChange(): void {
        this.viewModeChanged.next(this.selectedViewMode);
    }

    listenToSelectedFilesChanges(): void {
        this.locationLayoutEditViewDataService
            .getSelectedFiles()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.selectedFiles = resp;
            });
    }

    handleSearchInput(): void {
        fromEvent(this.searchElement.nativeElement, 'keyup')
            .pipe(
                map((event: any) => {
                    return event.target.value;
                }),
                debounceTime(1000),
                takeUntilDestroyed(this.destroyRef)
            )
            .subscribe(() => this.emitCurrentSearch());
    }

    emitCurrentSearch(): void {
        this.locationLayoutEditViewDataService.setCurrentSearch(this.currentSearch);
    }

    hasCADFilesSelected(): boolean {
        return !!this.selectedFiles && this.selectedFiles.some(file => file.fileType && file.fileType.toLowerCase() !== 'pdf');
    }

    uploadFile(event): void {
        const file: File = event.target.files[0];

        const reader = new FileReader();
        reader.readAsDataURL(file);

        reader.onload = () => {
            if (typeof reader.result === 'string') {
                const body = {
                    content: reader.result.toString().split(',')[1],
                    mediaType: mime?.getType(file.name),
                    name: file.name,
                    description: file.name
                };
                const layoutId = this.getLayoutId();

                this.locationLayoutEditViewService.uploadFile(layoutId, body)
                .pipe(takeUntilDestroyed(this.destroyRef))
                .subscribe({
                    next: () => {
                        this.locationLayoutEditViewDataService.setFilesRefresh();
                        this.locationLayoutEditViewDataService.setVersionsTreeRefresh();
                        this.onSuccess();
                    },
                    error: (err) => {
                        if (err?.error?.message) {
                            this.onError(err.error.message);
                        }
                    }
                });                
                this.fileInput.nativeElement.value = '';
            };
        }
    }

    onSuccess(): void {
        const successMessage = 'The file was successfully saved!';
        this.alertService.success(successMessage, null, null);
    }

    onError(message: string): void {
        const errorMessage = 'The file could not be saved.';
        this.alertService.error(message || errorMessage, null, null);
    }

    getLayoutId(): number {
        return this.currentLayout.id;
    }

    openLayoutDetails(): void {
        this.layoutDetailsOpened.next();
    }

    openPreview(): void {
        this.previewOpened.next();
    }

    isGuestAtMost(): boolean {
        return this.locationLayoutPermissionsService.isGuestAtMost();
    }

    isMarkForDeletionVisible(): boolean {
        return !this.isGuestAtMost() && this.isPageInEditMode && !this.isLayoutArchived(this.currentLayout);
    }

    isLayoutArchived(layoutVersion: ILayoutVersion): boolean {
        return isLayoutArchived(layoutVersion);
    }

    isUploadVisible(): boolean {
        return (
            !this.isArchiveVersionsNodeSelectedPipe.transform(this.currentLayout) &&
            !this.isGuestAtMost() &&
            !isLayoutArchived(this.currentLayout) &&
            this.isPageInEditMode
        );
    }

    isNewLayoutVisible(): boolean {
        return !this.isGuestAtMost() && this.isPageInEditMode && !this.isArchiveVersionsNodeSelectedPipe.transform(this.currentLayout);
    }

    createNewLayout(): void {
        const params = {
            locationId: this.locationDetails.id
        };
        this.locationLayoutEditViewService
            .saveLocationLayout({}, params)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: () => {
                    this.locationLayoutEditViewDataService.setVersionsTreeRefresh();
                    this.onSuccessLayout();
                },
                error: (err) => {
                    if (err?.error?.message) {
                        this.onErrorLayout(err.error.message);
                    }
                }
            });
    }

    onSuccessLayout(): void {
        const successMessage = 'The layout was successfully saved!';
        this.alertService.success(successMessage, null, null);
    }

    onErrorLayout(message?: string): void {
        const errorMessage = message || 'The layout could not be created.';
        this.alertService.error(errorMessage, null, null);
    }

    onSuccessMarkForDeletion(): void {
        const successMessage = 'File(s) successfully updated!';
        this.alertService.success(successMessage, null, null);
    }

    onErrorMarkForDeletion(message?: string): void {
        const errorMessage = message || 'File(s) could not be updated.';
        this.alertService.error(errorMessage, null, null);
    }
}

import { ChangeDetectorRef, Component, DestroyRef, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import { LocationLayoutEditViewService } from '../location-layout-edit-view.service';
import { ILayoutFile } from 'app/location-management/models/layouts-files.model';
import { ILayoutVersion } from 'app/location-management/models/layouts-versions.model';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { LocationLayoutEditViewDataService } from '../location-layout-edit-view-data.service';
import { AlertService } from 'app/location-management/utils/services/alert.service';
import { LOCATION_LAYOUT_PERMISSION_DENIED_TOOLTIP } from 'app/location-management/utils/location-management-messages.constants';
import { LocationLayoutPermissionsService } from 'app/location-management/utils/location-layout-permissions.service';
import { HttpErrorResponse } from '@angular/common/http';
import { isLayoutArchived } from 'app/location-management/utils/location-layout-general.constants';
import { LocationLayoutPrintService } from '../location-layout-print.service';
import { ParsingInProgressService } from 'app/location-management/parsing-in-progress-dialog/parsing-in-progress.service';
import { LAYOUT_CAROUSEL_ITEMS } from 'app/location-management/utils/location-carousel.constants';
import * as fileSaver from 'file-saver';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-location-layout-thumbnail-view',
    templateUrl: './location-layout-thumbnail-view.component.html',
    styleUrls: ['../../../location-layout.scss']
})
export class LocationLayoutThumbnailViewComponent implements OnInit {
    @Input() set selectedLayout(newSelectedLayout: ILayoutVersion) {
        this.layout = newSelectedLayout;
        this.currentSearch = null;
        this.requestParams = this.getRequestParams();
        this.getLocationLayouts();
    }
    @Input() isPageInEditMode: boolean;

    @Output() onFileSelect: EventEmitter<ILayoutFile[]> = new EventEmitter();

    layout: ILayoutVersion;
    thumbnails: ILayoutFile[];
    selectedFiles: ILayoutFile[] = [];
    currentSearch: string;
    requestParams: any;
    LOCATION_LAYOUT_PERMISSION_DENIED_TOOLTIP = LOCATION_LAYOUT_PERMISSION_DENIED_TOOLTIP;
    private readonly destroyRef = inject(DestroyRef);

    constructor(
        public locationLayoutEditViewDataService: LocationLayoutEditViewDataService,
        private readonly locationLayoutPermissionsService: LocationLayoutPermissionsService,
        private readonly locationLayoutEditViewService: LocationLayoutEditViewService,
        private readonly locationLayoutPrintService: LocationLayoutPrintService,
        private readonly parsingInProgressService: ParsingInProgressService,
        public helperService: HelperService,
        private readonly alertService: AlertService,
        public cdr: ChangeDetectorRef
    ) {}

    ngOnInit() {
        this.listenToSearchChanges();
        this.listenToFilesRefresh();
    }

    listenToFilesRefresh(): void {
        this.locationLayoutEditViewDataService
            .getFilesRefresh()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(() => this.getLocationLayouts());
    }

    onSelect() {
        this.selectedFiles = this.thumbnails.filter(x => x.isSelected);
        this.emitSelectedFiles();
    }

    private getLocationLayouts(): void {
        this.locationLayoutEditViewService
            .getFiles(this.layout.id, this.requestParams)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (resp) => {
                    this.thumbnails = resp.body;
                    this.resetSelectedLocations();
                    this.helperService.detectChanges(this.cdr);
                },
                error: (error: HttpErrorResponse) => {
                    if (error?.error?.message) {
                        this.alertService.error(error.error.message, null, null);
                    }
                }
            });
    }    

    listenToSearchChanges(): void {
        this.locationLayoutEditViewDataService
            .getCurrentSearch()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(resp => {
                this.currentSearch = resp;
                this.resetSelectedLocations();
                this.requestParams = this.getRequestParams();
                this.getLocationLayouts();
            });
    }

    getRequestParams(): any {
        const params: any = {
            ...(this.currentSearch ? { query: this.currentSearch } : {})
        };
        params.sort = this.helperService.sort('createdDate', -1);

        return params;
    }

    resetSelectedLocations(): void {
        this.selectedFiles = [];
        this.emitSelectedFiles();
    }

    emitSelectedFiles(): void {
        this.onFileSelect.next(this.selectedFiles);
    }

    openFileDetail(file: ILayoutFile, isEdit = false) {
        file.editMode = isEdit;
        this.locationLayoutEditViewDataService.setFileDetails(file);
    }

    isMenuOptionVisible(): boolean {
        return !this.isGuestAtMost() && this.isPageInEditMode && !isLayoutArchived(this.layout);
    }

    downloadFile(file: ILayoutFile) {
        this.parsingInProgressService.openParsingInProgressDialog(LAYOUT_CAROUSEL_ITEMS);
        this.locationLayoutEditViewService.downloadFile(file.id)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
            next: (resp) => {
                const blob = new Blob([resp.body], { type: 'octet/stream' });
                const filename = resp.headers.get('filename');
                const downloadFile = fileSaver.saveAs(blob, filename);
                window.open(downloadFile, '_self');
                this.parsingInProgressService.closeParsingInProgressDialog();
            },
            error: (error: HttpErrorResponse) => {
                this.parsingInProgressService.closeParsingInProgressDialog();
                if (error?.error?.message) {
                    this.alertService.error(error.error.message, null, null);
                }
            }
        });        
    }

    markFile(file: ILayoutFile) {
        const params = {
            locationLayoutPackageId: this.layout.id,
            fileIds: [file.id]
        };
        const message = file.pendingDeletion ? 'restored' : 'marked as deletion';

        this.locationLayoutEditViewService.markFiles(params)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
            next: (resp) => {
                this.getLocationLayouts();
                this.locationLayoutEditViewDataService.setVersionsTreeRefresh();
                this.onSuccess(message);
            },
            error: (error) => {
                if (error?.error?.message) {
                    this.onError(error.error.message);
                }
            }
        });        
    }

    printFile(file: ILayoutFile) {
        this.locationLayoutPrintService.printFiles([file]);
    }

    isPDF(file: ILayoutFile): boolean {
        return !!file && !!file.fileType && file.fileType.toLowerCase() === 'pdf';
    }

    isGuestAtMost(): boolean {
        return this.locationLayoutPermissionsService.isGuestAtMost();
    }

    onSuccess(message: string) {
        this.alertService.success(`The file has been successfully ${message}!`, null, null);
    }

    onError(message: string) {
        this.alertService.error(message, null, null);
    }
}

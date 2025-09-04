import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ILayoutVersion, LayoutVersion } from 'app/location-management/models/layouts-versions.model';
import { LocationManagementAddEditService } from 'app/location-management/location-management-add-edit/location-management-add-edit.service';
import { ILocationDetails } from 'app/location-management/models/location-details.model';
import { ILayoutFile } from 'app/location-management/models/layouts-files.model';
import { LocationLayoutEditViewDataService } from './location-layout-edit-view-data.service';
import { ARCHIVE_VERSIONS_NODE_NAME } from 'app/location-management/utils/location-layout-general.constants';
import { IsArchiveVersionsNodeSelectedPipe } from 'app/location-management/utils/view-pipes/is-archive-versions-node-selected.pipe';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-location-layout-edit-view',
    templateUrl: './location-layout-edit-view.component.html',
    styleUrls: ['../../location-layout.scss']
})
export class LocationLayoutEditViewComponent implements OnInit {
    locationId: number;
    fileDetails: ILayoutFile;
    locationDetails: ILocationDetails;
    layoutDetailsOpened: boolean;
    previewOpened: boolean;
    viewMode: string;
    selectedLayout: ILayoutVersion;
    updatableSelectedLayout: ILayoutVersion;
    // updatableLayout's purpose is to keep a shallow copy of the original object.
    // A copy which can be modified freely without losing original data, a copy that when compared against,
    // reflects the validity of the data saved in the DB, not necessarily the altered data.
    // Exactly the fix that suits current needs.
    archivedLayout: ILayoutVersion = new LayoutVersion(ARCHIVE_VERSIONS_NODE_NAME);
    layouts: ILayoutVersion[] = [];
    isPageInEditMode: boolean;
    private readonly destroyRef = inject(DestroyRef);

    constructor(
        private readonly router: Router,
        private readonly activatedRoute: ActivatedRoute,
        public locationLayoutEditViewDataService: LocationLayoutEditViewDataService,
        private readonly locationManagementAddEditService: LocationManagementAddEditService,
        private readonly isArchiveVersionsNodeSelectedPipe: IsArchiveVersionsNodeSelectedPipe
    ) {}

    ngOnInit() {
        this.extractIdFromNavigation();
        this.extractPageModeFromNavigation();
        this.listenToFileDetailChanges();
        this.listenToLayoutChanges();
    }

    private extractIdFromNavigation(): void {
        this.activatedRoute.params
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe((resp: { id: number }) => {
            if (!!resp && !!resp.id) {
                this.locationId = resp.id;
                this.getLocationDetails();
            }
        });
    }

    private extractPageModeFromNavigation(): void {
        this.isPageInEditMode = this.router.url.includes('edit');
    }

    listenToFileDetailChanges(): void {
        this.locationLayoutEditViewDataService
            .getFileDetails()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe((file: ILayoutFile) => {
                this.getFileDetails(file);
            });
    }

    listenToLayoutChanges(): void {
        this.locationLayoutEditViewDataService
            .getLayouts()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe((layouts: ILayoutVersion[]) => {
                this.layouts = layouts;
            });
    }

    getFileDetails(fileDetails: ILayoutFile): void {
        this.fileDetails = fileDetails;
        this.previewOpened = false;
    }

    closeFileDetails() {
        this.fileDetails = null;
    }

    private getLocationDetails(): void {
        this.locationManagementAddEditService.getLocationDetails(this.locationId)
        .pipe(takeUntilDestroyed(this.destroyRef)).subscribe((resp: ILocationDetails) => {
            this.locationDetails = resp;
        });
    }

    receiveSelectedLayout($event: ILayoutVersion): void {
        this.selectedLayout = $event;
        this.updateSelectedLayoutCopy();
        this.closeFileDetails();
        if (this.isArchiveVersionsNodeSelectedPipe.transform(this.selectedLayout)) {
            this.layoutDetailsOpened = false;
            this.previewOpened = false;
        }
    }

    receiveViewMode($event: string): void {
        this.viewMode = $event;
    }

    updateSelectedLayout(selectedLayout: ILayoutVersion): void {
        this.selectedLayout = selectedLayout;
        this.updateSelectedLayoutCopy();
    }

    openLayoutDetails(layoutVersion?: ILayoutVersion): void {
        if (!!layoutVersion && this.isArchiveVersionsNodeSelectedPipe.transform(this.selectedLayout)) {
            const archivedLayout = this.layouts.find(layout => layout.id === layoutVersion.id) || {};
            this.archivedLayout = Object.assign(archivedLayout, layoutVersion);
            this.layoutDetailsOpened = true;
        } else {
            this.layoutDetailsOpened = !this.layoutDetailsOpened;
        }
    }

    closeLayoutDetails(): void {
        this.layoutDetailsOpened = false;
    }

    openPreview(): void {
        this.previewOpened = !this.previewOpened;
        if (this.previewOpened) {
            this.fileDetails = null;
        }
    }

    updateSelectedLayoutCopy(): void {
        this.updatableSelectedLayout = { ...this.selectedLayout};
    }
}
import { Component, DestroyRef, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import { TreeNode } from 'primeng/api';
import { LocationLayoutEditViewService } from '../location-layout-edit-view.service';
import { ILocationDetails } from 'app/location-management/models/location-details.model';
import { ILayoutVersion, LayoutVersion } from 'app/location-management/models/layouts-versions.model';
import { LocationLayoutEditViewDataService } from '../location-layout-edit-view-data.service';
import { HttpErrorResponse } from '@angular/common/http';
import { AlertService } from 'app/location-management/utils/services/alert.service';
import { ARCHIVE_VERSIONS_NODE_NAME } from 'app/location-management/utils/location-layout-general.constants';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-location-layout-versions-tree',
    templateUrl: './location-layout-versions-tree.component.html',
    styleUrls: ['../../../location-layout.scss']
})
export class LocationLayoutVersionsTreeComponent implements OnInit {
    @Input() locationDetails: ILocationDetails;
    @Output() onSelectedLayout: EventEmitter<ILayoutVersion> = new EventEmitter();

    treeLayouts: TreeNode[] = [];
    selectedLayout: TreeNode;
    private readonly destroyRef = inject(DestroyRef);

    constructor(
        private readonly locationLayoutEditViewDataService: LocationLayoutEditViewDataService,
        private readonly alertService: AlertService,
        private readonly locationLayoutEditViewService: LocationLayoutEditViewService
    ) {}

    ngOnInit() {
        this.listenToVersionTreeRefresh();
        this.listenToFilesRefresh();
        this.getLocationLayouts();
    }

    listenToFilesRefresh(): void {
        this.locationLayoutEditViewDataService
            .getFilesRefresh()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(() => this.getLocationLayouts());
    }

    listenToVersionTreeRefresh(): void {
        this.locationLayoutEditViewDataService
            .getVersionsTreeRefresh()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(() => {
                this.getLocationLayouts();
            });
    }

    getLocationLayouts(): void {
        const params = {
            locationId: this.locationDetails.id
        };
    
        this.locationLayoutEditViewService.getLocationLayouts(params)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
            next: (resp) => {
                this.setTreeAccordingToLayouts(resp.body);
                this.locationLayoutEditViewDataService.setLayouts(resp.body);
            },
            error: (error: HttpErrorResponse) => {
                if (error?.error?.message) {
                    this.alertService.error(error.error.message, null, null);
                }
            }
        });
    }    

    setTreeAccordingToLayouts(layouts: ILayoutVersion[]): void {
        this.treeLayouts = [];
        this.setTreeCurrentVersion(layouts);
        this.setTreePreviousVersions(layouts);
    }

    private setTreeCurrentVersion(layouts: ILayoutVersion[]): void {
        const currentVersion: ILayoutVersion = layouts.find(layout => !layout.endDate);

        this.treeLayouts.push({
            label: 'Location Layout',
            expandedIcon: 'pi pi-folder-open',
            collapsedIcon: 'pi pi-folder',
            selectable: false,
            expanded: true,
            children: [
                {
                    label: 'Current',
                    expandedIcon: 'pi pi-folder-open',
                    collapsedIcon: 'pi pi-folder',
                    selectable: !currentVersion,
                    expanded: true,
                    children: currentVersion ? [this.mapCurrentVersionToTreeNode(currentVersion)] : null
                }
            ]
        });

        this.preselectCurrentVersion(currentVersion);
    }

    private preselectCurrentVersion(currentVersion: ILayoutVersion): void {
        if (currentVersion) {
            this.selectedLayout = this.treeLayouts[0].children[0].children[0];
            this.onSelectedLayout.next(this.selectedLayout.data);
        } else {
            this.selectedLayout = this.treeLayouts[0].children[0];
        }
    }

    private mapCurrentVersionToTreeNode(currentVersion: ILayoutVersion): TreeNode {
        const currentNode = {
            label: currentVersion.versionName,
            data: currentVersion,
            icon: 'pi pi-file'
        };
        return currentNode;
    }

    private setTreePreviousVersions(layouts: ILayoutVersion[]): void {
        const previousVersions: ILayoutVersion[] = layouts
            .filter(layout => !!layout.endDate)
            .sort((l1: ILayoutVersion, l2: ILayoutVersion) => l2.id - l1.id);

        this.treeLayouts.push({
            label: ARCHIVE_VERSIONS_NODE_NAME,
            expandedIcon: 'pi pi-folder-open',
            collapsedIcon: 'pi pi-folder',
            selectable: true,
            expanded: true,
            children: previousVersions.map(version => this.mapPreviousVersionToTreeNode(version))
        });
    }

    private mapPreviousVersionToTreeNode(version: ILayoutVersion): TreeNode {
        return {
            label: version.versionName,
            data: version,
            icon: 'pi pi-file'
        };
    }

    onNodeSelect(): void {
        setTimeout(() => {
            if (this.selectedLayout.label === ARCHIVE_VERSIONS_NODE_NAME) {
                this.onSelectedLayout.next(new LayoutVersion(ARCHIVE_VERSIONS_NODE_NAME));
            } else {
                this.onSelectedLayout.next(this.selectedLayout.data);
            }
        });
    }
}

import { Component, DestroyRef, inject, Input, OnInit, ViewChild } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { IMappingError } from 'app/location-management/utils/mapping-errors.model';
import { ITEMS_PER_PAGE } from '../../.../../../../utils/constants/pagination.constants';
import { PARTIAL_SUBMITTED_TABLE_COLUMNS } from './partial-submitted-section-table.constants';
import { LocationSizeOverviewMassUpdateDialogService } from '../location-size-overview-mass-update-dialog.service';
import * as fileSaver from 'file-saver';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'jhi-partial-submitted-section',
    templateUrl: './partial-submitted-section.component.html',
    styleUrls: ['../../../../pax-management.scss']
})
export class PartialSubmittedSectionComponent implements OnInit {
    @ViewChild(MatPaginator, { static: true }) paginator: MatPaginator;
    @ViewChild(MatSort, { static: true }) sort: MatSort;

    private readonly destroyRef = inject(DestroyRef);

    @Input() mappingErrors: IMappingError[];
    @Input() fileId: number;

    mappingErrorsDataSource: MatTableDataSource<IMappingError> = new MatTableDataSource([]);
    pageSize = ITEMS_PER_PAGE;
    dataSourceFields: any;
    totalRecords: number;

    constructor(public locationSizeOverviewMassUpdateDialogService: LocationSizeOverviewMassUpdateDialogService) {}

    ngOnInit() {
        this.mappingErrorsDataSource = new MatTableDataSource<IMappingError>(this.mappingErrors);
        this.mappingErrorsDataSource.paginator = this.paginator;
        this.mappingErrorsDataSource.sort = this.sort;
        this.dataSourceFields = PARTIAL_SUBMITTED_TABLE_COLUMNS;
        this.totalRecords = this.mappingErrors.length;
    }

    getErrorsAsList(errorList: string): string[] {
        return errorList.split(';');
    }

    downloadErrorsFile(): void {
        this.locationSizeOverviewMassUpdateDialogService.downloadErrosFile(this.fileId).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(resp => {
            const blob = new Blob([resp.body], { type: 'octet/stream' });
            const filename = resp.headers.get('filename');
            const downloadFile = fileSaver.saveAs(blob, filename);
            window.open(downloadFile, '_self');
        });
    }
}

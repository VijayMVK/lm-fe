import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { of } from 'rxjs';
import { PartialSubmittedSectionComponent } from './partial-submitted-section.component';
import { LocationSizeOverviewMassUpdateDialogService } from '../location-size-overview-mass-update-dialog.service';
import { IMappingError } from 'app/location-management/utils/mapping-errors.model';
import { PARTIAL_SUBMITTED_TABLE_COLUMNS } from './partial-submitted-section-table.constants';
import { HttpHeaders, HttpResponse } from '@angular/common/http';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faDownload } from '@fortawesome/free-solid-svg-icons';
import { NO_ERRORS_SCHEMA } from '@angular/core';

const mockService = {
    downloadErrosFile: jest.fn().mockReturnValue(of(new HttpResponse({
        body: new Blob(['error content'], { type: 'octet/stream' }),
        headers: new HttpHeaders({ 'filename': 'errors.xlsx' })
    })))
};

describe('PartialSubmittedSectionComponent', () => {
    let component: PartialSubmittedSectionComponent;
    let fixture: ComponentFixture<PartialSubmittedSectionComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [
                HttpClientTestingModule,
                MatPaginatorModule,
                MatSortModule,
                MatTableModule,
                NoopAnimationsModule,
                MatTooltipModule,
                FontAwesomeModule
            ],
            schemas: [NO_ERRORS_SCHEMA],
            declarations: [PartialSubmittedSectionComponent],
            providers: [
                { provide: LocationSizeOverviewMassUpdateDialogService, useValue: mockService }
            ]
        }).compileComponents();
        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faDownload);
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(PartialSubmittedSectionComponent);
        component = fixture.componentInstance;
        component.mappingErrors = [{ errorList: 'Error1;Error2' }] as unknown as IMappingError[];
        component.fileId = 123;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize data source and paginator', () => {
        expect(component.mappingErrorsDataSource).toBeDefined();
        expect(component.mappingErrorsDataSource.paginator).toBe(component.paginator);
        expect(component.mappingErrorsDataSource.sort).toBe(component.sort);
        expect(component.dataSourceFields).toEqual(PARTIAL_SUBMITTED_TABLE_COLUMNS);
        expect(component.totalRecords).toBe(component.mappingErrors.length);
    });

    it('should convert error list to array', () => {
        const errors = component.getErrorsAsList('Error1;Error2');
        expect(errors).toEqual(['Error1', 'Error2']);
    });

    it('should call downloadErrorsFile and process the response', () => {
        component.downloadErrorsFile();
        expect(mockService.downloadErrosFile).toHaveBeenCalledWith(component.fileId);
    });
});

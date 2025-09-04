import { TestBed, ComponentFixture } from '@angular/core/testing';
import { MatDialogRef } from '@angular/material/dialog';
import { of } from 'rxjs';
import { CitiesActionsComponent } from './cities-actions.component';
import { CitiesService } from '../cities.service';
import { ReactiveFormsModule } from '@angular/forms';
import { HttpHeaders, HttpResponse } from '@angular/common/http';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { CitiesDataService } from '../cities-data.service';
import { ParsingInProgressService } from 'app/location-management/parsing-in-progress-dialog/parsing-in-progress.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import * as FileSaver from 'file-saver';

describe('CitiesActionsComponent', () => {
    let component: CitiesActionsComponent;
    let fixture: ComponentFixture<CitiesActionsComponent>;
    let citiesDataService: CitiesDataService;
    let citiesService: CitiesService;
    let parsingInProgressService: ParsingInProgressService;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [CitiesActionsComponent],
            imports: [ReactiveFormsModule, HttpClientTestingModule],
            schemas: [NO_ERRORS_SCHEMA],
            providers: [
                CitiesDataService,
                CitiesService,
                ParsingInProgressService,
                {
                    provide: MatDialogRef,
                    useValue: { close: jest.fn() },
                },
            ],
        }).compileComponents();

        citiesDataService = TestBed.inject(CitiesDataService);
        citiesService = TestBed.inject(CitiesService);
        parsingInProgressService = TestBed.inject(ParsingInProgressService);

        fixture = TestBed.createComponent(CitiesActionsComponent);
        component = fixture.componentInstance;
        component.exportParams = {
            locationIds: [1, 2, 3],
            otherParam: 'test',
        };
        component.parsingInProgressDialogRef = TestBed.inject(MatDialogRef);
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should call citiesDataService.openAddEditDialog when openAddEditDialog is called', () => {
        jest.spyOn(citiesDataService, 'openAddEditDialog');
        component.openAddEditDialog();
        expect(citiesDataService.openAddEditDialog).toHaveBeenCalled();
    });

    it('should update exportParams and gridHasRows from citiesDataService.getTableData', () => {
        const responseMock = { exportParams: { a: 1 }, gridHasRows: true };
        jest.spyOn(citiesDataService, 'getTableData').mockReturnValue(of(responseMock));

        component.listenToExportParamsChange();

        expect(component.exportParams).toEqual(responseMock.exportParams);
        expect(component.gridHasRows).toBe(true);
    });

    it('should call parsingInProgressService.openParsingInProgressDialog in displayParsingInProgressDialog', () => {
        jest.spyOn(parsingInProgressService, 'openParsingInProgressDialog');
        component.displayParsingInProgressDialog();
        expect(parsingInProgressService.openParsingInProgressDialog).toHaveBeenCalled();
    });

    it('should export Excel and close the dialog', () => {
        const mockBlobData = new Blob(['mock content'], { type: 'octet/stream' });

        const mockHeaders = new HttpHeaders({
            filename: 'test-file.xlsx',
        });

        const mockHttpResponse = new HttpResponse<Blob>({
            body: mockBlobData,
            headers: mockHeaders,
            status: 200,
            statusText: 'OK',
            url: 'test-url',
        });

        jest.spyOn(citiesService, 'exportExcel').mockReturnValue(of(mockHttpResponse));
        const saveAsSpy = jest.spyOn(FileSaver, 'saveAs');
        saveAsSpy.mockReturnValue('blob://test-url');
        const openSpy = jest.spyOn(window, 'open').mockImplementation(() => null);
        component.exportExcel();

        expect(citiesService.exportExcel).toHaveBeenCalledWith({ otherParam: 'test' }, [1, 2, 3]);
        expect(saveAsSpy).toHaveBeenCalledWith(mockBlobData, 'test-file.xlsx');
        expect(openSpy).toHaveBeenCalled();
        const dialogRefSpy: jest.SpyInstance = jest.spyOn(component.parsingInProgressDialogRef, 'close');
        component.parsingInProgressDialogRef.close();
        expect(dialogRefSpy).toHaveBeenCalled();
    });
});

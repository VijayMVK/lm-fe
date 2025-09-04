import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialogRef } from '@angular/material/dialog';
import { of } from 'rxjs';
import { HttpHeaders, HttpResponse } from '@angular/common/http';
import { CountriesActionsComponent } from './countries-actions.component';
import { CountriesDataService } from '../countries-data.service';
import { ParsingInProgressService } from 'app/location-management/parsing-in-progress-dialog/parsing-in-progress.service';
import { CountriesService } from '../countries.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import * as fileSaver from 'file-saver';


describe('CountriesActionsComponent', () => {
    let component: CountriesActionsComponent;
    let fixture: ComponentFixture<CountriesActionsComponent>;
    let parsingInProgressService: ParsingInProgressService;
    let countriesService: CountriesService;
    let countriesDataService: CountriesDataService;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [CountriesActionsComponent],
            imports: [HttpClientTestingModule],
            schemas: [NO_ERRORS_SCHEMA],
            providers: [
                ParsingInProgressService,
                CountriesService,
                CountriesDataService,
                { provide: MatDialogRef, useValue: { close: jest.fn() } },
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(CountriesActionsComponent);
        component = fixture.componentInstance;

        parsingInProgressService = TestBed.inject(ParsingInProgressService);
        countriesService = TestBed.inject(CountriesService);
        countriesDataService = TestBed.inject(CountriesDataService);
        component.parsingInProgressDialogRef = TestBed.inject(MatDialogRef);
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should set exportParams and gridHasRows on listenToExportParamsChange()', () => {
        const mockData = {
            exportParams: { query: 'test' },
            gridHasRows: true,
        };
        jest.spyOn(countriesDataService, 'getTableData').mockReturnValue(of(mockData));

        component.listenToExportParamsChange();

        expect(component.exportParams).toEqual(mockData.exportParams);
        expect(component.gridHasRows).toBeTruthy();
    });

    it('should export Excel and handle file download + dialog close', () => {
        const saveAsSpy = jest.spyOn(fileSaver, 'saveAs').mockReturnValue('blob://test-url');
        const openSpy = jest.spyOn(window, 'open').mockImplementation(() => null);

        component.exportParams = {
            otherParam: 'test',
            locationIds: [1, 2, 3],
        };

        const mockBlob = new Blob(['excel-data'], { type: 'octet/stream' });
        const mockHeaders = new HttpHeaders({
            filename: 'filename.xlsx',
        });
        const responseMock = new HttpResponse({
            body: mockBlob,
            headers: mockHeaders,
            status: 200,
            statusText: 'OK',
            url: 'test-url',
        });

        jest.spyOn(countriesService, 'exportExcel').mockReturnValue(of(responseMock));
        jest.spyOn(parsingInProgressService, 'openParsingInProgressDialog').mockReturnValue({
            close: jest.fn(),
        } as any);

        component.exportExcel();

        expect(parsingInProgressService.openParsingInProgressDialog).toHaveBeenCalled();
        expect(countriesService.exportExcel).toHaveBeenCalledWith({ otherParam: 'test' }, [1, 2, 3]);
        expect(saveAsSpy).toHaveBeenCalledWith(mockBlob, 'filename.xlsx');
        expect(openSpy).toHaveBeenCalled();
        expect(component.parsingInProgressDialogRef.close).toHaveBeenCalled();
    });
});

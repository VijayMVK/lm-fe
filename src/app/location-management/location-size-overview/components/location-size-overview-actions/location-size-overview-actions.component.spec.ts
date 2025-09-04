import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { of, Subject } from 'rxjs';
import { DateAdapter, MAT_DATE_FORMATS, MAT_DATE_LOCALE } from '@angular/material/core';
import { DayjsDateAdapter, MAT_DAYJS_DATE_ADAPTER_OPTIONS } from '../../../utils/dayjs-date-adapter/dayjs-date-adapter';
import { LocationSizeOverviewActionsComponent } from './location-size-overview-actions.component';
import { LocationSizeOverviewDataService } from '../../location-size-overview-data.service';
import { LocationSizeOverviewService } from '../../location-size-overview.service';
import { LocationSizeSpecificFiltersService } from '../../location-size-specific-filters.service';
import { PaxPermissionsService } from 'app/location-management/utils/pax-permissions.service';
import { ParsingInProgressService } from 'app/location-management/parsing-in-progress-dialog/parsing-in-progress.service';
import { LocationSizeIncludePaxDialogComponent } from './location-size-include-pax-dialog/location-size-include-pax-dialog.component';
import { LocationSizeOverviewMassUpdateDialogComponent } from '../location-size-overview-mass-update-dialog/location-size-overview-mass-update-dialog.component';
import { ParsingInProgressDialogComponent } from 'app/location-management/parsing-in-progress-dialog/parsing-in-progress-dialog.component';
import { MONTH_YEAR_FORMAT } from 'app/location-management/utils/datepicker-formats.constants';
import { Router } from '@angular/router';
import { MatDatepicker, MatDatepickerModule } from '@angular/material/datepicker';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { MatMenuModule } from '@angular/material/menu';
import { FaIconLibrary, FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { faDownload, faPlus, faFileExcel } from '@fortawesome/free-solid-svg-icons';
import { MatTooltipModule } from '@angular/material/tooltip';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { UnitConversionPipe } from 'app/location-management/utils/unit-conversion.pipe';

jest.mock('file-saver', () => ({
    saveAs: jest.fn()
}));

describe('LocationSizeOverviewActionsComponent', () => {
    let component: LocationSizeOverviewActionsComponent;
    let fixture: ComponentFixture<LocationSizeOverviewActionsComponent>;
    let locationSizeOverviewDataService: LocationSizeOverviewDataService;
    let locationSizeOverviewService: LocationSizeOverviewService;
    let locationSizeSpecificFiltersService: LocationSizeSpecificFiltersService;
    let paxPermissionsService: PaxPermissionsService;
    let parsingInProgressService: ParsingInProgressService;
    let dialog: MatDialog;
    let router: Router;
    let mockDialogRef: MatDialogRef<ParsingInProgressDialogComponent>;

    beforeEach(() => {
        mockDialogRef = {
            afterClosed: jest.fn(() => of({})),
            close: jest.fn()
        } as unknown as MatDialogRef<ParsingInProgressDialogComponent>;

        TestBed.configureTestingModule({
            imports: [
                HttpClientTestingModule,
                MatMenuModule,
                MatTooltipModule,
                NoopAnimationsModule,
                MatDatepickerModule,
                MatFormFieldModule,
                FormsModule,
                MatInputModule,
                FontAwesomeModule
            ],
            schemas: [NO_ERRORS_SCHEMA],
            declarations: [LocationSizeOverviewActionsComponent],
            providers: [
                { provide: DateAdapter, useClass: DayjsDateAdapter },
                { provide: MAT_DATE_FORMATS, useValue: MONTH_YEAR_FORMAT },
                { provide: MAT_DATE_LOCALE, useValue: 'en-US' },
                { provide: MAT_DAYJS_DATE_ADAPTER_OPTIONS, useValue: { useUtc: true } },
                {
                    provide: MatDialog,
                    useValue: {
                        open: jest.fn().mockReturnValue(mockDialogRef)
                    }
                },
                { provide: LocationSizeOverviewDataService, useValue: { getExportDataSubject: jest.fn(() => new Subject()), setSelectedPeriod: jest.fn((param: any) => new Subject()) } },
                {
                    provide: LocationSizeOverviewService,
                    useValue: {
                        exportExcel: jest.fn(() => of(new Blob(['test'], { type: 'octet/stream' })))
                    }
                },
                { provide: LocationSizeSpecificFiltersService, useValue: { addSpecificFilters: jest.fn(() => ({ filter: 'test' })) } },
                { provide: PaxPermissionsService, useValue: { getMostPermissiveRoleAvailable: jest.fn(() => ({ value: 'ROLE_USER' })) } },
                { provide: ParsingInProgressService, useValue: { openParsingInProgressDialog: jest.fn(() => mockDialogRef) } },
                { provide: Router, useValue: { getCurrentNavigation: jest.fn(() => ({ extras: { state: { period: new Date() } } })) } },
                UnitConversionPipe
            ]
        }).compileComponents();
        const library = TestBed.inject(FaIconLibrary);
        library.addIcons(faDownload, faPlus, faFileExcel);
        fixture = TestBed.createComponent(LocationSizeOverviewActionsComponent);
        component = fixture.componentInstance;
        parsingInProgressService = TestBed.inject(ParsingInProgressService);
        dialog = TestBed.inject(MatDialog);
        locationSizeOverviewService = TestBed.inject(LocationSizeOverviewService);

        fixture.detectChanges();
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should initialize correctly', () => {
        expect(component).toBeTruthy();
    });

    it('should open LocationSizeIncludePaxDialogComponent and handle response', () => {
        const mockDialogRef = {
            afterClosed: jest.fn(() => of('Pax Included')),
            close: jest.fn()
        } as unknown as MatDialogRef<LocationSizeIncludePaxDialogComponent>;

        (dialog.open as jest.Mock).mockReturnValue(mockDialogRef);
        component.exportParams = { filtersEnabled: false };
        component.exportExcel(false);
        expect(parsingInProgressService.openParsingInProgressDialog).toHaveBeenCalled();
    });

    it('should call exportExcel and process the response', () => {
        component.exportParams = { filtersEnabled: true };
        component.exportExcel(true);
        expect(parsingInProgressService.openParsingInProgressDialog).toHaveBeenCalled();
    });

    it('should update selectedPeriod and close datepicker', () => {
        const mockDatepicker = {
            close: jest.fn()
        } as unknown as MatDatepicker<Date>;

        const date = {
            $d: new Date()
        };
        component.updateModel(date, mockDatepicker);

        expect(mockDatepicker.close).toHaveBeenCalled();
    });

    it('should open LocationSizeOverviewMassUpdateDialogComponent', () => {
        component.openMassUpdateDialog();

        expect(dialog.open).toHaveBeenCalledWith(LocationSizeOverviewMassUpdateDialogComponent, {
            panelClass: 'update-dialog-panel',
            width: component.dialogWidth,
            disableClose: true,
            data: { unitOfMeasure: component.unitOfMeasure }
        });
    });

    describe('launchExport', () => {
        it('should not filter any params if filtersEnabled is true', () => {
            const mockParams = {
                filtersEnabled: true,
                ids: [1, 2],
                regionIds: [1],
                country: 'US'
            };
            const responseBlob = new Blob(['excelData'], { type: 'octet/stream' });
            const mockResp = {
                body: responseBlob,
                headers: {
                    get: jest.fn(() => 'filename.xlsx')
                }
            };
            const fileSaver = require('file-saver');
            const saveAsSpy = jest.spyOn(fileSaver, 'saveAs');
            jest.spyOn(locationSizeOverviewService, 'exportExcel').mockReturnValue(of(mockResp));
            component.parsingInProgressDialogRef = {
                close: jest.fn()
            } as any;
            component['launchExport'](mockParams, fileSaver);
            expect(mockParams.ids).toBeDefined();
            expect(saveAsSpy).toHaveBeenCalledWith(expect.any(Blob), 'filename.xlsx');
            expect(component.parsingInProgressDialogRef.close).toHaveBeenCalled();
        });

        it('should filter out ids and filterFields when filtersEnabled is false', () => {
            const mockParams = {
                filtersEnabled: false,
                ids: [123],
                regionIds: [2],
                country: 'US',
                localShopCode: 'ABC123',
                uom: 'SQM',
                sort: ['id,desc']
            };
            const expectedRemainingKeys = ['filtersEnabled', 'uom', 'sort'];
            const responseBlob = new Blob(['excelData'], { type: 'octet/stream' });
            const mockResp = {
                body: responseBlob,
                headers: {
                    get: jest.fn(() => 'filename.xlsx')
                }
            };
            const fileSaver = require('file-saver');
            const saveAsSpy = jest.spyOn(fileSaver, 'saveAs');

            jest.spyOn(locationSizeOverviewService, 'exportExcel').mockReturnValue(of(mockResp));
            component.parsingInProgressDialogRef = {
                close: jest.fn()
            } as any;
            component['launchExport'](mockParams, fileSaver);
            const remainingKeys = Object.keys(mockParams);
            expect(remainingKeys).toEqual(expect.arrayContaining(expectedRemainingKeys));
            expect(remainingKeys).not.toContain('ids');
            expect(remainingKeys).not.toContain('regionIds');
            expect(remainingKeys).not.toContain('localShopCode');
            expect(saveAsSpy).toHaveBeenCalled();
            expect(component.parsingInProgressDialogRef.close).toHaveBeenCalled();
        });
    });
});

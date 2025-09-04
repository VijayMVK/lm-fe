import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PaxConfigurationVersionsOverviewComponent } from './pax-configuration-versions-overview.component';
import { MatDialog } from '@angular/material/dialog';
import { of } from 'rxjs';
import { HelperService } from 'app/location-management/utils/services/helper.service';
import { PaxConfigurationService } from '../pax-configuration.service';
import { PaxPermissionsService } from 'app/location-management/utils/pax-permissions.service';
import { LocationManagementTrackByService } from 'app/location-management/utils/location-management-track-by.service';
import { NO_ERRORS_SCHEMA } from '@angular/core';

describe('PaxConfigurationVersionsOverviewComponent', () => {
    let component: PaxConfigurationVersionsOverviewComponent;
    let fixture: ComponentFixture<PaxConfigurationVersionsOverviewComponent>;

    const mockHelperService = {
        detectChanges: jest.fn(),
        sort: jest.fn().mockReturnValue('id,desc'),
    };

    const mockPaxConfigService = {
        checkForVersions: jest.fn().mockReturnValue(of(true)),
        getVersions: jest.fn().mockReturnValue(
            of({
                body: {
                    content: [{ id: 1, endDate: null }],
                    totalElements: 1,
                },
            })
        ),
    };

    const mockPaxPermissionsService = {
        getMostPermissiveRoleAvailable: jest.fn().mockReturnValue({ value: 'PAX_CONTRIBUTOR' }),
    };

    const mockMatDialog = {
        open: jest.fn().mockReturnValue({
            afterClosed: jest.fn().mockReturnValue(of(true)),
        }),
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [PaxConfigurationVersionsOverviewComponent],
            schemas: [NO_ERRORS_SCHEMA],
            providers: [
                { provide: HelperService, useValue: mockHelperService },
                { provide: PaxConfigurationService, useValue: mockPaxConfigService },
                { provide: PaxPermissionsService, useValue: mockPaxPermissionsService },
                { provide: MatDialog, useValue: mockMatDialog },
                LocationManagementTrackByService,
            ],
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(PaxConfigurationVersionsOverviewComponent);
        component = fixture.componentInstance;

        component.configuration = {
            subregion: { id: 1 },
            country: { id: 2 },
        } as any;

        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should check for versions on initialization', () => {
        component.checkForVersions();
        expect(mockPaxConfigService.checkForVersions).toHaveBeenCalledWith({
            subregionId: 1,
            countryId: 2,
        });
        expect(component.hasVersions).toBe(true);
    });

    it('should lazy load data', () => {
        const lazyLoadEvent = { first: 0, rows: 10 } as any;
        component.lazyLoad(lazyLoadEvent);

        expect(mockPaxConfigService.getVersions).toHaveBeenCalledWith({
            subregionId: 1,
            countryId: 2,
            page: 0,
            size: 10,
            sort: 'id,desc',
        });

        expect(component.rows).toEqual([{ id: 1, endDate: null }]);
        expect(component.totalRecords).toBe(1);
    });

    it('should select version and emit events', () => {
        const version = { id: 1, endDate: null } as any;
        component.rows = [version];
        component.selectVersion(version);
        expect(component.selectedVersion).toBe(version);
    });

    it('should detect missing end date', () => {
        component.selectedVersion = { id: 1, endDate: null } as any;
        expect(component.endDateIsMissing()).toBe(true);

        component.selectedVersion = { id: 1, endDate: '2024-01-01' } as any;
        expect(component.endDateIsMissing()).toBe(false);
    });

    it('should trigger discard dialog if end date is missing', () => {
        const version = { id: 1, endDate: null } as any;
        component.selectedVersion = version;

        component.conditionallySelectVersion(version);
    });

    it('should open the editor to add the first version', () => {
        component.addFirstVersion();
        expect(component.isEditorOpen).toBe(true);
    });

    it('should track rows by id', () => {
        const row = { id: 1 };
        expect(component.rowTrackById(row)).toBe(1);
    });
});

import { DatePipe } from "@angular/common";
import { HttpClientTestingModule } from "@angular/common/http/testing";
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { ApplicationInsightsService } from '../../../utils/services/application-insights.service';
import { AccountService } from 'app/location-management/utils/services/account.service';
import { IOrganicGrowthGeneralInfo } from "app/location-management/models/organic-growth-general-info.model";
import { PeriodPipe } from "app/location-management/utils/organic-growth-period.pipe";
import { OrganicGrowthPermissionsService } from "app/location-management/utils/organic-growth-permissions.service";
import { YesNoPipe } from 'app/location-management/utils/yes-no.pipe';
import { TableModule } from "primeng/table";
import { OrganicGrowthOverviewTableComponent } from "../organic-growth-overview-table.component";
import { MatCheckboxChange } from "@angular/material/checkbox";

describe('OrganicGrowthOverviewTableComponent Select Feature', () => {
    let component: OrganicGrowthOverviewTableComponent;
    let fixture: ComponentFixture<OrganicGrowthOverviewTableComponent>;
    let organicGrowthData: IOrganicGrowthGeneralInfo = { id: 1 };
    let selectItemSpy: jest.SpyInstance;
    const IDS = [1, 2, 3, 4];

    const OrganicGrowthPermissionServiceMock = {
        isGuest: jest.fn(),
        isContributor: jest.fn()
    }

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [OrganicGrowthOverviewTableComponent],
            providers: [
                { provide: OrganicGrowthPermissionsService, useValue: OrganicGrowthPermissionServiceMock },
                AccountService,
                PeriodPipe,
                DatePipe,
                AccountService,
                ApplicationInsightsService
            ],
            imports: [HttpClientTestingModule, TableModule, YesNoPipe]
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(OrganicGrowthOverviewTableComponent);
        component = fixture.componentInstance;

        selectItemSpy = jest.spyOn(component, 'selectItem');

        component.ngOnInit();
        fixture.detectChanges();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should clear selections on resetSelectedOrganicGrowths', () => {
        component.selectedIds = IDS;
        component.allSelectedOnPage = true;

        component.resetSelectedOrganicGrowths();

        expect(component.selectedIds).toEqual([]);
        expect(component.allSelectedOnPage).toBe(false);
    });

    it('should select all on page', () => {
        const event: MatCheckboxChange = {source: null, checked: true};
        component.tableRows = [
            { id: 1 },
            { id: 2 },
            { id: 3 },
            { id: 4 },
            { id: 5 }
        ];

        component.selectAllOnPage(event);

        expect(component.allSelectedOnPage).toBe(true);
        expect(selectItemSpy).toHaveBeenCalledTimes(5);
    });


    it('should select Item', () => {
        const event: MatCheckboxChange = {source: null, checked: true};

        component.selectItem(event, organicGrowthData);

        expect(component.selectedIds).toContain(organicGrowthData.id);
    });

    it('should deselect Item', () => {
        const event: MatCheckboxChange = {source: null, checked: false};

        component.selectedIds = [1];
        component.selectItem(event, organicGrowthData);

        expect(component.selectedIds).not.toContain(organicGrowthData.id);
    });

    it('should return true if all on page are selected', () => {
        component.selectedIds = IDS;
        component.tableRows = [{id:1},{id:2},{id:3},{id:4}];

        const result = component.allOnPageAreSelected();

        expect(result).toBe(true);
    });

    it('should return false if not all on page are selected', () => {
        component.selectedIds = IDS;
        component.tableRows = [{id:1},{id:2},{id:3},{id:4},{id:5}];

        const result = component.allOnPageAreSelected();

        expect(result).toBe(false);
    });

    it('should return false if nothing is selected', () => {
        component.selectedIds = [];

        const result = component.allOnPageAreSelected();

        expect(result).toBe(false);
    });

    it('should return true if row is selected', () => {
        component.selectedIds = [1];

        const result: boolean = component.isRowSelected(organicGrowthData);

        expect(result).toBe(true);
    });

    it('should return false if row is selected', () => {
        component.selectedIds = [2];

        const result: boolean = component.isRowSelected(organicGrowthData);

        expect(result).toBe(false);
    });

});
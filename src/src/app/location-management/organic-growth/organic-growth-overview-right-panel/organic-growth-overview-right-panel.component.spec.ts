import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { OrganicGrowthOverviewRightPanelComponent } from './organic-growth-overview-right-panel.component';
import { OrganicGrowthOverviewService } from '../organic-growth-overview.service';
import { ORGANIC_GROWTH_SCOPES } from 'app/location-management/utils/organic-growth-general.constants';
import { HttpClientModule } from '@angular/common/http';
import { ScopePipe } from './../../utils/organic-growth-scope.pipe'
import { IRequestOrganicGrowth } from 'app/location-management/models/organic-growth-general-info.model';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatIconModule } from "@angular/material/icon";
import { ClipboardService } from 'ngx-clipboard';
import { By } from '@angular/platform-browser';

describe('OrganicGrowthOverviewRightPanelComponent', () => {
    let component: OrganicGrowthOverviewRightPanelComponent;
    let fixture: ComponentFixture<OrganicGrowthOverviewRightPanelComponent>;
    let clipboardServiceMock: jest.Mocked<ClipboardService>;
    let router: Router;
    let organicGrowthOverviewService: OrganicGrowthOverviewService;
    const REASON = { id: 1, adjustmentReasonCode: 'NCY ', adjustmentReasonDescription: 'New Current Year' };
    const OG_COMMENTS: string = 'comments';
    const ID: number = 1;
    const LOCATION_ID: number = 1;
    const SAVE_BODY: IRequestOrganicGrowth = {
        id: ID,
        isInScope: true,
        comments: OG_COMMENTS,
        reasonId: REASON.id
    };

    beforeEach(async () => {
        clipboardServiceMock = {
            copy: jest.fn()
        } as unknown as jest.Mocked<ClipboardService>;
        await TestBed.configureTestingModule({
            declarations: [OrganicGrowthOverviewRightPanelComponent, ScopePipe],
            providers: [
                Router,
                OrganicGrowthOverviewService,
                { provide: ClipboardService, useValue: clipboardServiceMock }
            ],
            imports: [HttpClientModule, MatTooltipModule, MatIconModule]
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(OrganicGrowthOverviewRightPanelComponent);
        component = fixture.componentInstance;
        router = TestBed.inject(Router);
        organicGrowthOverviewService = TestBed.inject(OrganicGrowthOverviewService);

        component.instantiateFormControl();
        component.id = ID;
        component.organicGrowthData = {
            location: { locationId: LOCATION_ID },
            period: null,
            isInScope: true,
            reason: REASON,
            ogComments: OG_COMMENTS,
            comments: null,
            ogDiscrepancies: null,
            userUpdated: false
        };
        fixture.detectChanges();
    });

    afterEach(() => {
        fixture.destroy();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize the form', () => {
        const form = component.ogForm;
        expect(form).toBeInstanceOf(FormGroup);
        expect(form.controls.ogScope).toBeDefined();
        expect(form.controls.adjustmentReason).toBeDefined();
        expect(form.controls.comments).toBeDefined();
    });

    it('should navigate to location view', () => {
        jest.spyOn(router, 'navigate');
        component.navigateToLocationView();
        expect(router.navigate).toHaveBeenCalledWith([`/locations/view/${ID}`]);
    });

    it('should assign values', () => {
        component.assignValues();
        const form = component.ogForm;
        expect(form.controls.ogScope.value).toBe(ORGANIC_GROWTH_SCOPES.IN_SCOPE);
        expect(form.controls.adjustmentReason.value).toEqual(REASON);
        expect(form.controls.comments.value).toEqual(OG_COMMENTS);
    });

    it('should save the form', () => {
        jest.spyOn(organicGrowthOverviewService, 'saveOrganicGrowth');
        jest.spyOn(component, 'onSuccess');
        jest.spyOn(component, 'onError');
        component.assignValues();
        component.save();

        expect(organicGrowthOverviewService.saveOrganicGrowth).toHaveBeenCalledWith(SAVE_BODY);
    });

    it('should close the right panel', () => {
        jest.spyOn(component.onRightPanelClose, 'emit');
        component.close();
        expect(component.onRightPanelClose.emit).toHaveBeenCalledWith(true);
    });

    it('should clear adjustment reason when clicking close from field', () => {
        const clearAdjustmentReasonSpy: jest.SpyInstance = jest.spyOn(component, 'clearAdjustmentReason');

        component.assignValues();
        component.isPanelInEditMode = true;
        fixture.detectChanges();
        const clearButton: HTMLButtonElement = fixture.nativeElement.querySelector('#clearAdjustmentReasonBtn');
        clearButton.click();

        expect(clearAdjustmentReasonSpy).toHaveBeenCalled();
        expect(component.ogFormControl.adjustmentReason).toBeDefined();
        expect(component.ogFormControl.adjustmentReason.value).toBeNull();
    });

    it('should copy the globalShopCode to clipboard and show the tooltip message', () => {
        const globalCode = '12345';
        component.organicGrowthData = {
            location: {
                globalShopCode: globalCode,
                locationId: 0
            }
        };
        component.isPanelInEditMode = false;
        component.copyToClipboard(globalCode);
        expect(clipboardServiceMock.copy).toHaveBeenCalledWith(globalCode);
        expect(component.hasBeenCopied).toBe(true);
        jest.advanceTimersByTime(1500);
        expect(component.hasBeenCopied).toBe(true);
    });

    it('should display the fa-icon when the conditions are met', () => {
        component.organicGrowthData = {
            location: {
                globalShopCode: '123456',
                locationId: 0
            }
        };
        component.isPanelInEditMode = false;
        fixture.detectChanges();
        const faIcon = fixture.debugElement.query(By.css('fa-icon'));
        expect(faIcon).toBeTruthy();
        expect(faIcon.nativeElement.style.display).not.toBe('none');
    });

    it('should not display the fa-icon when the conditions are not met', () => {
        component.organicGrowthData = null;
        component.isPanelInEditMode = true;
        fixture.detectChanges();
        const faIcon = fixture.debugElement.query(By.css('fa-icon'));
        expect(faIcon).toBeNull();
    });
});
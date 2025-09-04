import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EditInputComponent } from './edit-input.component';
import { TRANSIT_LOCATION_AIRPORT } from '../models/transit-location-type-options.constants';

describe('EditInputComponent', () => {
    let component: EditInputComponent;
    let fixture: ComponentFixture<EditInputComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [EditInputComponent],
        }).compileComponents();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(EditInputComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });


    it('should set current value on init', () => {
        component.value = 'currentValue';

        component.ngOnInit();

        expect(component.initialValue).toEqual('currentValue');
    });

    it('should properly split iata code from terminal name', () => {
        component.type = TRANSIT_LOCATION_AIRPORT;
        component.value = 'CODE - NAME';

        expect(component.initialValue).toEqual('NAME');
    });

    it('should emit event on save', () => {
        const emitSpy = jest.spyOn(component.saveEvent, 'emit');
        component.currentValue = 'currentValue';

        component.onSave();

        expect(emitSpy).toHaveBeenCalled();
    });
});
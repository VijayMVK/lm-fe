import { PreventUnwantedKeysDirective } from './prevent-unwanted-keys.directive';
import { Component, DebugElement } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

@Component({
    template: `<input jhiLMPreventUnwantedKeys />`
})
class TestComponent { }

describe('PreventUnwantedKeysDirective', () => {
    let fixture: ComponentFixture<TestComponent>;
    let inputEl: DebugElement;

    beforeEach(() => {
        TestBed.configureTestingModule({
            declarations: [TestComponent, PreventUnwantedKeysDirective]
        });
        fixture = TestBed.createComponent(TestComponent);
        inputEl = fixture.debugElement.query(By.directive(PreventUnwantedKeysDirective));
        fixture.detectChanges();
    });

    it('should create an instance', () => {
        const directive = new PreventUnwantedKeysDirective();
        expect(directive).toBeTruthy();
    });

    it('should call preventDefault for unwanted key', () => {
        const event = new KeyboardEvent('keyup', { key: 'Tab' });
        const preventDefaultSpy = jest.spyOn(event, 'preventDefault');

        inputEl.triggerEventHandler('keyup', event);

        expect(preventDefaultSpy).toHaveBeenCalled();
    });

    it('should not call preventDefault for allowed key', () => {
        const event = new KeyboardEvent('keyup', { key: 'A' });
        const preventDefaultSpy = jest.spyOn(event, 'preventDefault');

        inputEl.triggerEventHandler('keyup', event);

        expect(preventDefaultSpy).not.toHaveBeenCalled();
    });
});

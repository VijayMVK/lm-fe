import { Directive, ElementRef, Input, AfterViewInit, Renderer2 } from '@angular/core';

@Directive({
    selector: '[gridScrollbar]'
})
export class GridScrollbarDirective implements AfterViewInit {
    @Input() horizontalClass = 'has-horizontal-scrollbar';
    @Input() verticalClass = 'has-vertical-scrollbar';

    constructor(private readonly el: ElementRef, private readonly renderer: Renderer2) { }

    ngAfterViewInit(): void {
        const hostElem = this.el?.nativeElement;
        const scrollableBody = hostElem.querySelector('.p-datatable-scrollable-body');
        const scrollableTable = hostElem.querySelector('.p-datatable-scrollable-body-table');
        if (scrollableBody && scrollableTable) {
            const hasHorizontal = scrollableBody.scrollWidth > scrollableBody.clientWidth;
            const hasVertical = scrollableTable.clientHeight > scrollableBody.clientHeight;
            if (hasHorizontal) {
                this.renderer.addClass(hostElem, this.horizontalClass);
            } else {
                this.renderer.removeClass(hostElem, this.horizontalClass);
            }
            if (hasVertical) {
                this.renderer.addClass(hostElem, this.verticalClass);
            } else {
                this.renderer.removeClass(hostElem, this.verticalClass);
            }
        }
    }
}

import { StickyHeaderService } from './sticky-header.service';

describe('StickyHeaderService', () => {
    let service: StickyHeaderService;

    beforeEach(() => {
        service = new StickyHeaderService();
        document.body.innerHTML = `
            <div id="header-0" class=""></div>
            <div id="header-1" class="d-none"></div>
        `;
    });

    afterEach(() => {
        document.body.innerHTML = '';
        jest.clearAllMocks();
    });

    describe('isStickyHeaderActive', () => {
        it('should return true if pageYOffset is greater than scrollThreshold', () => {
            Object.defineProperty(window, 'pageYOffset', { value: 200, configurable: true });
            expect(service.isStickyHeaderActive()).toBe(true);
        });

        it('should return false if pageYOffset is less than or equal to scrollThreshold', () => {
            Object.defineProperty(window, 'pageYOffset', { value: 100, configurable: true });
            expect(service.isStickyHeaderActive()).toBe(false);
        });
    });

    describe('switchBetweenStickyAndNonStickyHeader', () => {
        it('should do nothing if headers are not found', () => {
            document.body.innerHTML = '';
            const result = service.switchBetweenStickyAndNonStickyHeader();
            expect(result).toBeUndefined();
        });

        it('should add sticky-header and remove d-none when sticky is active', () => {
            Object.defineProperty(window, 'pageYOffset', { value: 200, configurable: true });

            service.switchBetweenStickyAndNonStickyHeader();

            const sticky = document.getElementById('header-0');
            const nonSticky = document.getElementById('header-1');

            expect(sticky.classList.contains('sticky-header')).toBe(true);
            expect(nonSticky.classList.contains('d-none')).toBe(false);
        });

        it('should remove sticky-header and add d-none when sticky is not active', () => {
            Object.defineProperty(window, 'pageYOffset', { value: 50, configurable: true });

            const sticky = document.getElementById('header-0');
            sticky.classList.add('sticky-header');

            const nonSticky = document.getElementById('header-1');
            nonSticky.classList.remove('d-none');

            service.switchBetweenStickyAndNonStickyHeader();

            expect(sticky.classList.contains('sticky-header')).toBe(false);
            expect(nonSticky.classList.contains('d-none')).toBe(true);
        });
    });
});

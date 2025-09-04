import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { LocationLoyaltyOverviewComponent } from './location-loyalty-overview/location-loyalty-overview.component';
import { LocationLoyaltyRoutingModule } from './location-loyalty-routing.module';

describe('LocationLoyaltyRoutingModule', () => {
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LocationLoyaltyRoutingModule],
      providers: [provideRouter([])],
    }).compileComponents();

    router = TestBed.inject(Router);
  });

  it('should contain the expected route', () => {
    const routes = router.config;
    expect(routes).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          path: 'overview',
          component: LocationLoyaltyOverviewComponent,
        }),
      ])
    );
  });
});

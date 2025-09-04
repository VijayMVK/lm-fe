import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LocationLoyaltyOverviewComponent } from './location-loyalty-overview/location-loyalty-overview.component';

const routes: Routes = [
  {
    path: 'overview',
    component: LocationLoyaltyOverviewComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class LocationLoyaltyRoutingModule { }

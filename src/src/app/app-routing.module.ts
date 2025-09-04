import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { locationManagementRoutes } from './location-management/location-management.route';

const routes: Routes = locationManagementRoutes;

@NgModule({
  imports: [RouterModule.forRoot(routes , { useHash: true, enableTracing: false })],
  exports: [RouterModule]
})
export class AppRoutingModule { }

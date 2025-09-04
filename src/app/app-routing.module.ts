import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    loadChildren: () => import('./location-management/location-management.module').then(m => m.LocationManagementModule)
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes , { useHash: true, enableTracing: false })],
  exports: [RouterModule]
})
export class AppRoutingModule { }

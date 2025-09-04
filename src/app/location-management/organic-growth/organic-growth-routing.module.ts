import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { OrganicGrowthOverviewComponent } from './organic-growth-overview.component';

const routes: Routes = [
  {
    path: '',
    component: OrganicGrowthOverviewComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class OrganicGrowthRoutingModule { }

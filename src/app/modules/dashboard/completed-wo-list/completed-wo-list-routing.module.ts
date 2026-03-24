import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CompletedWoListComponent } from './completed-wo-list.component';

const routes: Routes = [
  { path: '', component: CompletedWoListComponent}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CompletedWoListRoutingModule { }

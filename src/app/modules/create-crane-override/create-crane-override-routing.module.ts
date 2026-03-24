import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CreateCraneOverrideComponent } from './create-crane-override.component';

const routes: Routes = [
  { path: '', component: CreateCraneOverrideComponent}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CreateCraneOverrideRoutingModule { }

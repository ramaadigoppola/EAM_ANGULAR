import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { NotificationCreateComponent } from './notification-create/notification-create.component';
import { NotificationSummaryComponent } from './notification-summary/notification-summary.component';
import { NotificationListComponent } from './notification-list/notification-list.component';

const routes: Routes = [
  { path: '', component: NotificationListComponent },
  { path: 'create', component: NotificationCreateComponent },
  { path: 'summary', component: NotificationSummaryComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class NotificationRoutingModule { }
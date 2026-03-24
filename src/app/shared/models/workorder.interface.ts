import { MetaData } from './types';

export interface TWorkOrdSummarySet {
  __metadata: MetaData;
  OrderId: string;
  Maintplant: string;
  PlantName: string;
  Equipment: string;
  EquiDescrip: string;
  ShortText: string;
  Priority: string;
  PriorityText: string;
  CreatedByID: string;
  CreatedByName: string;
  WoType: string;
  LongText: string;
  StartDate: string;
  FinishDate: string;
  WorkCenter: string;
  SuperiorEquipNum: string;
  SuperiorEquip: string;
  Notif_Number: string;
  Code_Group: string;
  Coding: string;
  Request_Type: string;
  Item_Key: string;
  Category: string;
  Item_Categ_Text: string;
  Part: string;
  Part_Text: string;
  Issue_Group: string;
  Issue_Code: string;
  Issue_Text: string;
  Cause_Group: string;
  Cause_Code: string;
  Cause_Categtext: string;
  Actvity_Group: string;
  Actvity_Code: string;
  Actvity_Categtext: string;
  CreatedDateTime: string;
  Eqp_Dwn_Date_time: string;
  Est_Eqp_Ret_Date_Time: string;
  NotifDateTime: string;
  Crane_Went_Down_Date_Time: string;
  Est_Return_Service_Date_Time: string;
  ReportedBy: string;
  ReportedByName: string;
  ActivityCode: string;
  Etag: string;
  WOStatus: string;
  RemStatus: string;
  TotScore: string;
  RndOfInsp: string;
  EqpReading: string;
}
export class WorkOrder {
  OrderId!: string;
  OrderType!: string;
  ActivityType!: string;
  Equipment!: string;
  subEquipment!:string;
  Maintplant!: string;
  LocWkCtr!: string;
  Priority!: string;
  ShortText!: string;
  LongText!: string;
  StartDate!: string;
  FinishDate!: string;
  StrmlfnDateTime!: string;
  EndmlfnDateTime!: string;
  CodeGroup!: string;
  Coding!: string;
  WOStatus!: string;
  NotifDateTime!: string;
  Reportedby!: string;
  RndOfInsp!: string;
  WOHeadertoWOOperation: WOOperation[] = [
    new WOOperation(), // Initialize with default values
  ];
  NewLongText!: string;
  RemStatus!: string;
}

export class WOOperation {
  Orderid!: string;
  Activity!: string;
  ControlKey = 'PM01';
  Description = 'text';
  ActCodegrp!: string;
  ActCode!: string;
  CauseCodegrp!: string;
  CauseCode!: string;
  DCodegrp!: string;
  DlCodegrp!: string;
  Dcode!: string;
  Dlcode!: string;
}
export interface WorkPlanUpdateOrComplete {
  Orderid: string;
  Activity: string;
  ControlKey: string;
  Description: string;
  Workers: string;
  ActualHours: string;
  PlannedHours: string;
  AdditionalDetails: string;
  CompleteOperation: string;
  Priority: string;
  NewLongText: string;
  NewPartsText: string;
  MDwntime: string;
}


export class documentObj {
  DocKey: any;
  DoctoFileMulti: any;

}

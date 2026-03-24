  
  import { Maintactytype } from "../enums/common.enums";
import { MetaData } from "./types";
  export interface TNotificationHeaderSet {
    __metadata: MetaData;
    CreatedById: string;
    CreatedDateTime: string;
    FinishDate: string;
    Notif_Number: string;
    Maint_Plant: string;
    Equip_Number: string;
    Equip_Desc: string;
    Description: string;
    NotifDateTime: string;
    NotifTypeDesc: string;
    Priority: string;
    CraneWentDownDateTime: string;
    EstReturnServiceDateTime: string;
    Request_Type: string;
    NotifAdditional_Details: string;
    NotifHdr_to_NotifItem: NotifHdr_to_NotifItem;
    SuperiorEquip: string;
    ReportedBy: string;
    ReportedByName: string;
    Maintactytype: string;
    SuperiorEquipNum: string;
    StartDate: string;
  }

  export class NotifHdr_to_NotifItem {
    results: Array<Item> = [];
  }
  
  export class Item {
    __metadata!: MetaData;
    Acitivi_categtext!: string;
    ActCode!: string;
    ActCodegrp!: string;
    CasueCodegrp!: string;
    CauseCode!: string;
    DCode!: string;
    DCodegrp!: string;
    DlCode!: string;
    DlCodegrp!: string;
    Issue_text!: string;
    Item_Categ_text!: string;
    Item_Key!: string;
    Notif_Number!: string;
    Part_text!: string;
    cause_categtext!: string;
  }

export class NotifItem {
  NotifNo = '';
  Objkey = '00000000';
  TextLine = '';
  ActKey = '0001';
  ActSortNo = '0001';
  ActCodegrp!: string;
  ActCode!: string;
  ItemSortNo = '0001';
  CauseKey = '0001';
  CauseSortNo = '0001';
  ItemKey = '0001';
  CauseCodegrp!: string;
  CauseCode!: string;
  DCodegrp!: string;
  DlCodegrp = '';
  Dcode!: string;
  Dlcode!: string;
}

export class Notification {
  // tslint:disable-next-line:variable-name
  __metadata!: MetaData;
  NotifType = 'N2';
  Equipment!: string;
  ShortText!: string;
  Priority = '';
  MalfunendDateTime!: string;
  StrmlfnDateTime!: string;
  PriorityText!: string;
  CodeGroup!: string;
  Coding!: string;
  Maintplant!: string;
  NotifNo = ' ';
  NoLongText!: string;
  Reportedby!: string;
  // tslint:disable-next-line:variable-name
  NotifHeader_to_NotifItem: Array<NotifItem> = [];
  Maintactytype!: "200" | Maintactytype;
  NotifDateTime!: string;
  // tslint:disable-next-line:variable-name
  Equip_Desc!: string;
  removeReason!: string;

  /* Below variables are used for showing the notification list */
  NotifNum!: string;
  Notiftype!: string;
  NotifTypeDesc!: string;
  Desc: string | undefined;
  CreatedDateTime!: string;
  EquipDesc!: string;
  Plant!: string;
  EquipNum!: string;
  SuperiorEquip!: string;
  ReportedBy!: string;
  ReportedByName!: string;
  // tslint:disable-next-line:variable-name
  Notif_Number!: string;
  BadBoxNo!: string;
  OrderId!: string;
}

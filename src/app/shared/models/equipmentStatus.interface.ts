export interface TEqpAvlStatusSet {
    results?: EqpAvlStatusSet[] | null;
  }
  
  export interface EqpAvlStatusSet {
    WERKS: string;
    NAME1: string;
    EQUNR: string;
    EQKTX: string;
    STATUS: string;
    STATUSTXT: Array<string>;
    SUBSTATUS: string;
    SUBTXT: string;
    BEGDTTIME: string;
    REASON: string;
    EXRDTTIME: string | null;
    NEWLONGTXT: string;
    LONGTXT: string;
    REPTYPE: string;
    isEditted: boolean;
    AUFNR: string;
  }

  export interface EquipmentStatusOptions {
    STATUS: string;
    STATUSTXT: string;
  }

  export interface backDateEquipmentStatus {
    WERKS: string;
    EQUNR: string;
    EQKTX: string;
    STATUS: string;
    STATUSTXT: string;
    SUBSTATUS: string;
    SUBTXT: string;
    BEGDTTIME: string;
    ENDDTTIME: string;
    NEWLONGTXT: string;
    EXBEGDTTIME: string;
  }
  
  //below interfaces will  be removed when workorder functionality is implimented
  export class WorkOrder {
    OrderId = '';
    OrderType = 'NM02';
    ActivityType = '022';
    Equipment!: string;
    subEquipment!: string;
    Maintplant!: string;
    LocWkCtr = 'MECHANIC';
    Priority = '';
    ShortText!: string;
    LongText = '';
    StartDate!: string;
    FinishDate!: string;
    StrmlfnDateTime!: string;
    EndmlfnDateTime!: string;
    DocKey!: string;
    CodeGroup!: string;
    Coding!: string;
    NotifDateTime!: string;
    WOHeadertoWOOperation: Array<WorkOrderHeadToItem> = [];
    Maintactytype: string | undefined;
    Reportedby!: string;
    // tslint:disable-next-line:variable-name
    Equip_Desc!: string;
  
    /* Below variables are used for showing the work order list */
    BasicFinishDate: string | undefined;
    BasicStartDate: string | undefined;
    CreatedByID!: string;
    CreatedByName!: string;
    WoType!: string;
    Equidescr!: string;
    Priodesc!: string;
    PriorityKey!: string;
    CreatedDateTime!: string;
    Plant!: string;
    Shorttext!: string;
    SuperiorEquip!: string;
    WOHeadertoFileMulti: Array<WorkOrderImageData> | undefined;
    NewLongText!: string;
    WOStatus!: string;
    RemStatus!: string;
    PMOrdStatus!: string;
    DueDays!: string | number;
    RndOfInsp!: string;
  }

  export class WorkOrderHeadToItem {
    Orderid = '';
    Activity = '';
    ControlKey = 'PM01';
    Description = 'text';
    ActCode!: string;
    ActCodegrp!: string;
    CauseCode!: string;
    CauseCodegrp!: string;
    Dcode!: string;
    DCodegrp!: string;
    DlCodegrp = '';
    Dlcode = '';
  }

  export class WorkOrderImageData {
    FileName!: string;
    FileCont!: string;
    MimeType = 'image/jpeg';
    OrderId = '';
    Activity = '022';
    DocKey!: string;
    results: Array<WorkOrderImageData> = [];
  }

import { MetaData } from './types';

export class PmNotification {
    Notif_Number!: "";
    NotifType!: "N1"| "";
    Short_text!:  "";
    Equnr!: string;
    Equip_Desc!: "";
    Plant!: string;
    Name1!: string;
    NotifDateTime!:  "";
    StartDate!: string;
    EndDate!:  "";
    CreatedBy!: "";
    Interval!: string;
    Shift!: string;
    Category!: "" | "022";
    OprType!: "C"|""| "D";
  }
  

  export interface EquipmentNotification {
    Category: string;
    CreatedBy: string;
    EndDate: string;
    Equip_Desc: string;
    Equnr: string;
    Interval: string;
    Name1: string;
    NotifDateTime: string;
    NotifType: string;
    Notif_Number: string;
    OprType: string;
    Plant: string;
    Shift: string;
    Short_text: string;
    StartDate: string;
  }
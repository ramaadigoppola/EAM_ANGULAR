import { Maintactytype } from "../enums/common.enums";
import { MetaData } from "./types";


export class PayLoadCreateCraneOverride {
  __metadata!: MetaData;  
  NotifType = 'N3'; // Notification type, e.g., "N3"
  Equipment!: string; // Equipment ID, e.g., "11-2046"
  Maintplant!: string; // Maintenance plant ID, e.g., "I747"
  NotifNo = ''; // Notification number, empty if new
  NoLongText!: string; // Description or comments, e.g., "mistaken"
  Maintactytype!: "029" | Maintactytype; // Maintenance activity type, e.g., "029"
  NotifDateTime!: string; // Notification date-time in ISO format or timestamp
  NotifHeader_to_NotifItem: Array<NotifItem> = []; // Array of NotifItem
  BadBoxNo!: string;

}

export class NotifItem {
    NotifNo = ''; // Notification number, empty if new
    Objkey = ''; // Object key
    TextLine = ''; // Description line or additional comments
    ActKey = '0001'; // Activity key, e.g., "0001"
    ActSortNo = '0001'; // Activity sort number, e.g., "0001"
    ActCodegrp!: string; // Activity code group
    ActCode!: string; // Activity code
    ItemSortNo = '0001'; // Item sort number, e.g., "0001"
    CauseKey!: string; // Cause key
    CauseSortNo = '0001'; // Cause sort number, e.g., "0001"
    CauseText!:string;
    ItemKey = '0001'; // Item key, e.g., "0001"
    CauseCodegrp!: string; // Cause code group, e.g., "CAT1"
    CauseCode!: string; // Cause code, e.g., "SC2"
    DlCodegrp!: string; // Damage code group, e.g., "FE-CATG"
    Dlcode!: string; // Damage code, e.g., "CAT1"
}
  
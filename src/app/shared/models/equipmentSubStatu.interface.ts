export interface EquipmentSubStatusDataArray {
    results: Array<EquipmentSubStatusData>;
  }
  
  export interface EquipmentSubStatusData {
    CATEGORY: string;
    STATUS: string;
    STATUSTXT: string;
  }

  export interface StatusOption {
    STATUS: string;
    STATUSTXT: string;
  }
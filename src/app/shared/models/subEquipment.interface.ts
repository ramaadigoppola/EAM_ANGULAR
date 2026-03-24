
import { MetaData } from "./types";

export interface TSubEquipmentAPI {
    results?: SubEquipmentAPI[];
  }
  
  export interface SubEquipmentAPI {
    __metadata: MetaData;
    EQKTX: string;
    EQUNR: string;
    selected: boolean;
  }
  
import { MetaData } from "./types";

export interface TPartCodeSet {
    results?: PartCodeSet[] | null;
  }
  
  export interface PartCodeSet {
    __metadata: MetaData;
    Katalogart: string;
    Codegruppe: string;
    Code: string;
    Sprache: string;
    Kurztext: string;
    Inaktiv: string;
    Status: string;
    selected: boolean;
  }
  
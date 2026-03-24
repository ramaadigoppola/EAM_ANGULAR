import { MetaData } from "./types";

export interface TReportedBySet {
    results?: ReportedBySet[] | null;
  }
  export interface ReportedBySet {
    __metadata: MetaData;
    NameText: string;
    Plant: string;
    RacifId: string;
    selected: boolean;
  }
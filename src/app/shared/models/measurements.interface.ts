import { MetaData } from "./types";

export interface MeasurementEquipment {
  __metadata?: MetaData;
  Plant: string;
  Name1: string;
  EquipNumber: string;
  CurrReading: string;
  EquipDescr: string;
  LastCaptBy: string;
  LastCaptByName: string;
  LastCaptDateTime: string;
  LastReading: string;
  MaintIntv: string;
  MeasDocNo: string;
  MeasPoint: string;
  MeasPtNumber: string;
}

export interface MeasurementsResponse {
  results: MeasurementEquipment[];
}

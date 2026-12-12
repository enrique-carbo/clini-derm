import Dexie, { type Table } from 'dexie';
import type {
  ClinicalAssessment,
  PatientRecord,
} from '../features/scales/types';

export class CliniDermDatabase extends Dexie {
  patients!: Table<PatientRecord, string>;
  assessments!: Table<ClinicalAssessment, string>;

  constructor() {
    super('cliniderm_db');
    this.version(1).stores({
      patients: 'id, recordId, fullName, updatedAt',
      assessments: 'id, patientId, pathology, visitDate, updatedAt, syncStatus',
      syncQueue: '++id, entityType, entityId, status, timestamp',
    });
    // v2: the local sync queue was removed. CliniDerm stores data only on this
    // device, so there is nothing to push. Dexie drops the legacy table.
    this.version(2).stores({
      patients: 'id, recordId, fullName, updatedAt',
      assessments: 'id, patientId, pathology, visitDate, updatedAt',
      syncQueue: null,
    });
  }
}

export const db = new CliniDermDatabase();

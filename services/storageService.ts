import { Patient, Evaluator, AssessmentLog } from '../types';

const KEYS = {
  PATIENTS: 'pedicare_patients',
  EVALUATORS: 'pedicare_evaluators',
  ASSESSMENTS: 'pedicare_assessments',
};

export const storageService = {
  getPatients: (): Patient[] => {
    const data = localStorage.getItem(KEYS.PATIENTS);
    return data ? JSON.parse(data) : [];
  },

  addPatient: (patient: Patient) => {
    const list = storageService.getPatients();
    // Check duplicate HN
    if(list.some(p => p.hn === patient.hn)) {
        alert('มีผู้ป่วย HN นี้ในระบบแล้ว');
        return;
    }
    list.unshift(patient);
    localStorage.setItem(KEYS.PATIENTS, JSON.stringify(list));
  },

  updatePatient: (patient: Patient) => {
    const list = storageService.getPatients();
    const idx = list.findIndex(p => p.id === patient.id);
    if(idx !== -1) {
        list[idx] = patient;
        localStorage.setItem(KEYS.PATIENTS, JSON.stringify(list));
    }
  },

  deletePatient: (id: string) => {
    const list = storageService.getPatients();
    const newList = list.filter(p => p.id !== id);
    localStorage.setItem(KEYS.PATIENTS, JSON.stringify(newList));
  },

  getEvaluators: (): Evaluator[] => {
    const data = localStorage.getItem(KEYS.EVALUATORS);
    return data ? JSON.parse(data) : [];
  },

  addEvaluator: (evaluator: Evaluator) => {
    const list = storageService.getEvaluators();
    list.push(evaluator);
    localStorage.setItem(KEYS.EVALUATORS, JSON.stringify(list));
  },

  deleteEvaluator: (id: string) => {
    const list = storageService.getEvaluators();
    const newList = list.filter(e => e.id !== id);
    localStorage.setItem(KEYS.EVALUATORS, JSON.stringify(newList));
  },

  getAssessments: (): AssessmentLog[] => {
    const data = localStorage.getItem(KEYS.ASSESSMENTS);
    return data ? JSON.parse(data) : [];
  },

  saveAssessment: (log: AssessmentLog) => {
    const list = storageService.getAssessments();
    // Remove existing log if same patient, same topic, same iteration (Update logic)
    const filtered = list.filter(l => !(l.patientId === log.patientId && l.topicId === log.topicId && l.iteration === log.iteration));
    filtered.push(log);
    localStorage.setItem(KEYS.ASSESSMENTS, JSON.stringify(filtered));
  }
};
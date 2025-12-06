export interface Patient {
  id: string;
  hn: string;
  fullName: string;
  age?: string;
  diagnosis?: string;
  registeredDate: string;
}

export interface Evaluator {
  id: string;
  name: string;
  position?: string;
}

export interface AssessmentStep {
  id: string;
  text: string;
}

export interface Topic {
  id: string;
  title: string;
  steps: AssessmentStep[];
}

export interface AssessmentLog {
  id: string;
  patientId: string;
  topicId: string;
  iteration: 1 | 2 | 3;
  score: number;
  totalScore: number;
  passed: boolean;
  evaluatorName: string;
  timestamp: string;
  checklist: Record<string, boolean>; // stepId -> boolean
}

export enum AppView {
  HOME = 'HOME',
  DASHBOARD = 'DASHBOARD',
  PATIENT_LIST = 'PATIENT_LIST',
  ASSESSMENT_SELECT = 'ASSESSMENT_SELECT',
  ASSESSMENT_FORM = 'ASSESSMENT_FORM',
  EVALUATOR_MANAGE = 'EVALUATOR_MANAGE'
}
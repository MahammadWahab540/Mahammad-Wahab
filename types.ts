export enum OnboardingStage {
  LOGIN = 'LOGIN',
  GREETING = 'GREETING',
  PAYMENT_SELECTION = 'PAYMENT_SELECTION',
  FULL_PAYMENT_END = 'FULL_PAYMENT_END',
  CREDIT_CARD_END = 'CREDIT_CARD_END',
  NBFC_INFO = 'NBFC_INFO',
  CO_APPLICANT = 'CO_APPLICANT',
  KYC_END = 'KYC_END',
  FINAL_SUMMARY = 'FINAL_SUMMARY',
  COMPLETED = 'COMPLETED',
}

export interface StageConfig {
  id: OnboardingStage;
  name: string;
  progress: number;
  narrative: string | ((name: string) => string);
  validationPrompt?: string;
  prompt?: string;
  cta?: string;
  colorOverride?: string;
}

export enum MessageRole {
  USER = 'user',
  AGENT = 'agent',
}

export interface Message {
  role: MessageRole;
  text: string;
  timestamp: string;
}

export enum AvatarState {
  IDLE = 'IDLE',
  LISTENING = 'LISTENING',
  THINKING = 'THINKING',
  SPEAKING = 'SPEAKING',
}

// FIX: Added a global JSX declaration for the 'dotlottie-wc' custom element to resolve TypeScript errors.
declare global {
    namespace JSX {
        interface IntrinsicElements {
            'dotlottie-wc': any;
        }
    }
}

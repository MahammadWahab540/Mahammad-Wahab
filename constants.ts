import type { StageConfig } from './types';
import { Stage } from './types';

export const STAGE_CONFIGS: Record<Stage, StageConfig> = {
  [Stage.LOGIN]: {
    id: Stage.LOGIN,
    name: "Login",
    progress: 0,
    narrative: "",
    prompt: "Please enter your details to begin.",
  },
  [Stage.GREETING]: {
    id: Stage.GREETING,
    name: "Greeting",
    progress: 10,
    narrative: (name: string) => `Hi ${name}! I’m Maya, your onboarding assistant from NxtWave. Congratulations on completing your down payment — you’ve taken an incredible step toward your tech career! I’ll now guide you through the remaining steps of your onboarding journey. This process usually takes 5-7 days.`,
    validationPrompt: "Does that sound clear? Shall we move ahead with the next step?",
    prompt: "Say 'yes' or click 'Continue' to move forward.",
  },
  [Stage.PAYMENT_SELECTION]: {
    id: Stage.PAYMENT_SELECTION,
    name: "Payment",
    progress: 40,
    narrative: "Great. Let's look at your payment options. We have three simple choices: Full Payment, Credit Card, or a 0% EMI Loan through our NBFC partners. The 0% interest EMI is the most popular option. Which option would you like to proceed with?",
    prompt: "Choose an option: Full Payment, Credit Card, or EMI.",
  },
  [Stage.FULL_PAYMENT_END]: {
    id: Stage.FULL_PAYMENT_END,
    name: "Confirmation",
    progress: 100,
    narrative: "Nice choice! Our human expert will contact you shortly to complete the process. Your learning portal access will be given soon. Thank you for choosing full payment! Tap ‘I understood’ to continue.",
    prompt: "Awaiting user confirmation via the popup.",
  },
  [Stage.CREDIT_CARD_END]: {
    id: Stage.CREDIT_CARD_END,
    name: "Confirmation",
    progress: 100,
    narrative: "Got it. For the Credit Card payment, our human Program Registration Expert will reach out to assist you with the process. Please stay available for their call. Thank you for completing your onboarding with me!",
    prompt: "Our team will contact you shortly.",
  },
  [Stage.NBFC_INFO]: {
    id: Stage.NBFC_INFO,
    name: "EMI Details",
    progress: 60,
    narrative: "You've chosen the EMI option. To clarify, education institutes cannot directly offer loans. That's why we’ve partnered with RBI-registered and trusted NBFCs. They handle the loan process safely and digitally, allowing you to pay the same course fee in easy, 0% interest monthly installments. There are no hidden charges, and approvals are quick once documents are ready.",
    validationPrompt: "Does that make sense? Shall we move on to choosing the right co-applicant?",
    prompt: "Ready to discuss the co-applicant?",
    cta: 'Yes, that makes sense',
    colorOverride: '#22C55E',
  },
  [Stage.CO_APPLICANT]: {
    id: Stage.CO_APPLICANT,
    name: "Co-Applicant",
    progress: 80,
    narrative: "To make the approval smooth, we'll need a Right Co-Applicant — someone in your family with a regular income and an active bank account, usually a parent or sibling. We'll just need three things: their PAN, Aadhaar, and bank proof, plus a quick 15-second confirmation video. Once submitted, your loan is pushed to the NBFC for approval, and your seat gets locked for onboarding.",
    validationPrompt: "Are you ready to finalize the co-applicant so we can move to KYC?",
    prompt: "Ready to move to the final KYC step?",
    cta: "I'm ready",
  },
  [Stage.KYC_END]: {
    id: Stage.KYC_END,
    name: "Confirmation",
    progress: 100,
    narrative: "Perfect. Once you confirm your co-applicant, you'll get a KYC portal link at the bottom of the screen. Please complete it with your and your co-applicant's details. The overall process usually takes 3 days after document submission. We'll keep you updated at each step. Thank you for completing the onboarding process with me!",
    prompt: "Your KYC link will appear below.",
  },
  [Stage.FINAL_SUMMARY]: {
    id: Stage.FINAL_SUMMARY,
    name: "Confirmation",
    progress: 100,
    narrative: "Of course. To summarize: First, choose your payment option. If you select EMI, we'll guide you on finding a co-applicant and then you'll complete the KYC process using the link. The whole process is designed to be smooth and secure. Is everything clear?",
    prompt: "Let me know if you have any other questions.",
  },
  [Stage.COMPLETED]: {
    id: Stage.COMPLETED,
    name: "Completed",
    progress: 100,
    narrative: "Thank you for using the NxtWave Onboarding Agent. Have a great day!",
    prompt: "Onboarding complete!",
  }
};

export const STAGE_ORDER: Stage[] = [
  Stage.GREETING,
  Stage.PAYMENT_SELECTION,
  Stage.NBFC_INFO,
  Stage.CO_APPLICANT,
  Stage.KYC_END,
];

export const AVATAR_STATE_CONFIG: { [key: string]: { color: string, message: string | ((name: string) => string) } } = {
  [Stage.LOGIN]: { color: '#CBD5E1', message: 'Ready to begin' },
  IDLE: { color: '#CBD5E1', message: (name: string) => `Ready when you are, ${name}.` },
  LISTENING: { color: '#38BDF8', message: (name: string) => `I'm listening, ${name}...` },
  THINKING: { color: '#FACC15', message: 'Just a moment...' },
  SPEAKING: { color: '#2563EB', message: 'Speaking...' },
};
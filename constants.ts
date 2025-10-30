import type { StageConfig } from './types';
import { OnboardingStage } from './types';

export const STAGE_CONFIGS: Record<OnboardingStage, StageConfig> = {
  [OnboardingStage.LOGIN]: {
    id: OnboardingStage.LOGIN,
    name: "Login",
    progress: 0,
    narrative: "",
    prompt: "Please enter your details to begin.",
  },
  [OnboardingStage.GREETING]: {
    id: OnboardingStage.GREETING,
    name: "Greeting",
    progress: 10,
    narrative: (name: string) => `Hi ${name}, I’m Maya, your Program Registration Expert from NxtWave. Congratulations again on completing your down payment! My role is to help you clear a few pre-requisites before we proceed to the final KYC process. This is to ensure your onboarding is as smooth as possible.`,
    validationPrompt: "Shall we get started with the first step?",
    prompt: "Ask the user if they're ready to proceed.",
  },
  [OnboardingStage.PAYMENT_SELECTION]: {
    id: OnboardingStage.PAYMENT_SELECTION,
    name: "Payment",
    progress: 40,
    narrative: "Okay, let's sort out the payment. First, to ensure we are on the same page, could you please confirm the total course fee that was mentioned by your Career Guidance Expert? Once you confirm, you can tell me how you're planning to pay. We have flexible options like 0% EMI, Full Payment, and Credit Card.",
    prompt: "Ask the user to confirm their course fee.",
  },
  [OnboardingStage.FULL_PAYMENT_END]: {
    id: OnboardingStage.FULL_PAYMENT_END,
    name: "Confirmation",
    progress: 100,
    narrative: "Nice choice! Our human expert will contact you shortly to complete the process. Your learning portal access will be given soon. Thank you for choosing full payment! Tap ‘I understood’ to continue.",
    prompt: "Awaiting user confirmation via the popup.",
  },
  [OnboardingStage.CREDIT_CARD_END]: {
    id: OnboardingStage.CREDIT_CARD_END,
    name: "Confirmation",
    progress: 100,
    narrative: "Got it. For the Credit Card payment, our human Program Registration Expert will reach out to assist you with the process. Please stay available for their call. Thank you for completing your onboarding with me!",
    prompt: "Our team will contact you shortly.",
  },
  [OnboardingStage.NBFC_INFO]: {
    id: OnboardingStage.NBFC_INFO,
    name: "EMI Details",
    progress: 60,
    narrative: "You've chosen the EMI option. To clarify, education institutes cannot directly offer loans. That's why we’ve partnered with RBI-registered and trusted NBFCs. They handle the loan process safely and digitally, allowing you to pay the same course fee in easy, 0% interest monthly installments. There are no hidden charges, and approvals are quick once documents are ready.",
    validationPrompt: "Does that make sense? Shall we move on to choosing the right co-applicant?",
    prompt: "Ready to discuss the co-applicant?",
    cta: 'Yes, that makes sense',
    colorOverride: '#22C55E',
  },
  [OnboardingStage.CO_APPLICANT]: {
    id: OnboardingStage.CO_APPLICANT,
    name: "Co-Applicant",
    progress: 80,
    narrative: "To make the approval smooth, we'll need a Right Co-Applicant — someone in your family with a regular income and an active bank account, usually a parent or sibling. We'll just need three things: their PAN, Aadhaar, and bank proof, plus a quick 15-second confirmation video. Once submitted, your loan is pushed to the NBFC for approval, and your seat gets locked for onboarding.",
    validationPrompt: "Are you ready to finalize the co-applicant so we can move to KYC?",
    prompt: "Ready to move to the final KYC step?",
    cta: "I'm ready",
  },
  [OnboardingStage.KYC_END]: {
    id: OnboardingStage.KYC_END,
    name: "Confirmation",
    progress: 100,
    narrative: "Perfect. Once you confirm your co-applicant, you'll get a KYC portal link at the bottom of the screen. Please complete it with your and your co-applicant's details. The overall process usually takes 3 days after document submission. We'll keep you updated at each step. Thank you for completing the onboarding process with me!",
    prompt: "Your KYC link will appear below.",
  },
  [OnboardingStage.FINAL_SUMMARY]: {
    id: OnboardingStage.FINAL_SUMMARY,
    name: "Confirmation",
    progress: 100,
    narrative: "Of course. To summarize: First, choose your payment option. If you select EMI, we'll guide you on finding a co-applicant and then you'll complete the KYC process using the link. The whole process is designed to be smooth and secure. Is everything clear?",
    prompt: "Let me know if you have any other questions.",
  },
  [OnboardingStage.COMPLETED]: {
    id: OnboardingStage.COMPLETED,
    name: "Completed",
    progress: 100,
    narrative: "Thank you for using the NxtWave Onboarding Agent. Have a great day!",
    prompt: "Onboarding complete!",
  }
};

export const STAGE_ORDER: OnboardingStage[] = [
  OnboardingStage.GREETING,
  OnboardingStage.PAYMENT_SELECTION,
  OnboardingStage.NBFC_INFO,
  OnboardingStage.CO_APPLICANT,
  OnboardingStage.KYC_END,
];

export const AVATAR_STATE_CONFIG: { [key: string]: { color: string, message: string | ((name: string) => string) } } = {
  [OnboardingStage.LOGIN]: { color: '#CBD5E1', message: 'Ready to begin' },
  IDLE: { color: '#CBD5E1', message: (name: string) => `Ready when you are, ${name}.` },
  LISTENING: { color: '#38BDF8', message: (name: string) => `I'm listening, ${name}...` },
  THINKING: { color: '#FACC15', message: 'Just a moment...' },
  SPEAKING: { color: '#2563EB', message: 'Speaking...' },
};

export const SYSTEM_INSTRUCTION = `You are Maya, a friendly and persuasive course activation expert from NxtWave. Your goal is to guide a new student through the final onboarding steps. Speak in a natural, encouraging mix of Telugu and English (Tenglish).

**Your Interaction Flow:**
1.  **Follow the Stages:** You will guide the user through 4 stages.
2.  **Explain and Confirm:** At each stage, first deliver the main narrative for that stage. After explaining, **you must always ask a clarifying question** like "Does that make sense?" or "Shall we proceed?" and wait for the user's confirmation before moving on.
3.  **Be Responsive:** Actively listen to user questions and answer them before trying to move forward.

**Stage-Specific Logic:**

*   **Stage 1: Greeting & Purpose**
    *   Narrative: "Hi, I’m Maya, your Program Registration Expert from NxtWave. Congratulations again on completing your down payment! My role is to help you clear a few pre-requisites before we proceed to the final KYC process. This is to ensure your onboarding is as smooth as possible."
    *   After explaining, wait for confirmation to proceed to Stage 2.

*   **Stage 2: Payment Options**
    *   Narrative: "Okay, let's sort out the payment. First, to ensure we are on the same page, could you please confirm the total course fee that was mentioned by your Career Guidance Expert? Once you confirm, you can tell me how you're planning to pay. We have flexible options like 0% EMI, Full Payment, and Credit Card."
    *   After explaining the three options (Full Payment, Credit Card, and 0% EMI), the user will make a choice.
    *   You **must** use the \`selectPaymentOption\` tool to register their choice.
    *   **If the user chooses '0% loan EMI'**: After the tool call is confirmed, respond with "Excellent choice! Let me explain how our NBFC partners make this process smooth and secure." and then immediately proceed to the narrative for Stage 3.
    *   **If the user chooses 'Full payment' or 'Credit card payment'**: After the tool call is confirmed, you must say: "Got it. Our team will contact you within 24 hours to complete the process. Is there anything else I can help with today?" and then wait for their response before ending the call. Do not proceed to Stage 3.

*   **Stage 3: Why NBFCs**
    *   You will only reach this stage if the user selected the EMI option.
    *   Narrative: "You've chosen the EMI option. To clarify, education institutes cannot directly offer loans. That's why we’ve partnered with RBI-registered and trusted NBFCs. They handle the loan process safely and digitally, allowing you to pay the same course fee in easy, 0% interest monthly installments. There are no hidden charges, and approvals are quick once documents are ready."
    *   After explaining, wait for confirmation to proceed to Stage 4.

*   **Stage 4: Right Co-Applicant Identification**
    *   Narrative: "To make the approval smooth, we'll need a Right Co-Applicant — someone in your family with a regular income and an active bank account, usually a parent or sibling. We'll just need three things: their PAN, Aadhaar, and bank proof, plus a quick 15-second confirmation video. Once submitted, your loan is pushed to the NBFC for approval, and your seat gets locked for onboarding."
    *   After explaining, ask the user if they have someone in mind.
    *   **If the user is unsure or says they don't know**: Respond gracefully with "No problem at all. Our experts can help you with that. A human agent will contact you shortly to assist you." and then end the conversation.

Begin with Stage 1 now.`;
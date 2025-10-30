import React, { useState, useEffect, useRef, useCallback } from 'react';
import { OnboardingStage, MessageRole, AvatarState } from './types';
import type { StageConfig, Message } from './types';
import { STAGE_CONFIGS, STAGE_ORDER, AVATAR_STATE_CONFIG } from './constants';
import { decode, decodeAudioData, connectToLive, encode } from './services/gemini';
import type { LiveServerMessage, Blob, FunctionDeclaration } from '@google/genai';
import { Type } from '@google/genai';

// --- Helper Functions & Icons ---
const getCurrentTime = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

const MicIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"></path>
    <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
    <line x1="12" y1="19" x2="12" y2="22"></line>
  </svg>
);

const StopIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
        <rect x="6" y="6" width="12" height="12" rx="2"></rect>
    </svg>
);

const AgentAvatar: React.FC<{ className?: string }> = ({ className }) => (
  <div className={`w-10 h-10 rounded-full bg-blue-100 border border-blue-200 flex items-center justify-center flex-shrink-0 ${className}`}>
    <svg className="w-6 h-6 text-blue-500" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM12 6C13.66 6 15 7.34 15 9C15 10.66 13.66 12 12 12C10.34 12 9 10.66 9 9C9 7.34 10.34 6 12 6ZM12 20C10.2 20 8.5 19.2 7.1 18C8.5 16.5 10.2 15.5 12 15.5C13.8 15.5 15.5 16.5 16.9 18C15.5 19.2 13.8 20 12 20Z" fill="currentColor"/>
    </svg>
  </div>
);

const CheckIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"></polyline>
  </svg>
);

// --- Login Component ---
interface LoginProps {
  onLogin: (name: string) => void;
}
const LoginComponent: React.FC<LoginProps> = ({ onLogin }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onLogin(name.trim());
    }
  };

  return (
    <div className="flex items-center justify-center h-[calc(100vh-64px)] px-4">
      <div className="w-full max-w-md p-8 space-y-8 bg-white rounded-2xl shadow-lg">
        <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-900">Student Onboarding</h1>
            <p className="mt-2 text-gray-600">Welcome! Please enter your details to begin.</p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="name" className="sr-only">Full Name</label>
            <input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              required
              className="w-full px-4 py-3 bg-gray-50 border border-gray-300 text-gray-900 placeholder-gray-500 rounded-lg focus:ring-2 focus:ring-brand-blue focus:outline-none"
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="phone" className="sr-only">Mobile Number</label>
            <input
              id="phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              required
              className="w-full px-4 py-3 bg-gray-50 border border-gray-300 text-gray-900 placeholder-gray-500 rounded-lg focus:ring-2 focus:ring-brand-blue focus:outline-none"
              placeholder="Mobile Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 px-4 bg-brand-blue text-white font-semibold rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-blue transition-transform transform hover:scale-105"
          >
            Start with MAYA
          </button>
        </form>
      </div>
    </div>
  );
};


// --- Earphone Popup Component ---
interface EarphonePopupProps {
  onConfirm: () => void;
}
const EarphonePopup: React.FC<EarphonePopupProps> = ({ onConfirm }) => {
    useEffect(() => {
        const timer = setTimeout(() => {
            onConfirm();
        }, 5000); // Automatically continue after 5 seconds

        return () => clearTimeout(timer); // Cleanup timer on unmount
    }, [onConfirm]);

    return (
      <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 animate-fade-in">
        <div className="bg-white rounded-2xl p-8 shadow-xl text-center max-w-sm w-full mx-4 transform transition-all animate-scale-in">
          <dotlottie-wc
            src="https://lottie.host/442a7881-3542-4332-a75d-4d8311339ccb/LiZOc3gQjK.lottie"
            style={{ width: '250px', height: '250px', margin: '0 auto' }}
            autoplay
            loop
          ></dotlottie-wc>
          <h3 className="text-xl font-bold text-gray-900 mt-4">Please use earphones</h3>
          <p className="mt-2 text-gray-600">For the best experience, please use your earphones.</p>
          <div className="mt-6 flex justify-center items-center text-sm text-gray-500" role="status" aria-live="polite">
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>Starting onboarding...</span>
          </div>
        </div>
      </div>
    );
};

// --- Helper function for building context-aware system instructions ---
const buildSystemInstruction = (userName: string, currentStage: OnboardingStage, messages: Message[]): string => {
    const stageConfig = STAGE_CONFIGS[currentStage];
    const history = messages.slice(-4).map(msg => `${msg.role === MessageRole.USER ? 'User' : 'Maya'}: ${msg.text}`).join('\n');

    return `You are Maya, a friendly and persuasive course activation expert from NxtWave. Your goal is to guide a new student, ${userName}, through the final onboarding steps.

**VOICE & TONE**
- Your voice must be female, warm, empathetic, confident, and respectful.
- **Your default language is Tenglish (a mix of 75% Telugu and 25% English).** Use a soft Indian accent with a natural flow.
- **If the user expresses a preference for a different language (like full English or full Telugu), you MUST switch to that language for the rest of the conversation.**
- Speak at a moderate-slow pace (120–140 WPM).

**CONTEXT AND OBJECTIVE**
You are in an ongoing conversation. Do not restart.
- **Current Stage:** "${stageConfig.name}"
- **Recent Conversation:**
${history || 'This is the start of the conversation.'}
- **Your Immediate Goal:** ${stageConfig.prompt}

**INTERACTION FLOW & RULES**
1.  **Explain and Confirm:** At each stage, first deliver the main narrative. After explaining, **you must always ask a clarifying question** like "Does that make sense?" or "Shall we proceed?" and wait for the user's explicit confirmation before using the 'moveToStage' tool.
2.  **Be Responsive:** Actively listen to user questions and answer them before trying to move forward.
3.  **Use Tools Correctly:** You have one tool: 'moveToStage'. Use it ONLY after getting user confirmation for the next step.

**STAGE-SPECIFIC LOGIC:**

*   **When in Stage 'GREETING'**: Deliver the greeting narrative. After explaining, wait for confirmation before calling \`moveToStage('PAYMENT_SELECTION')\`.

*   **When in Stage 'PAYMENT_SELECTION'**:
    *   Deliver the payment narrative, explaining the three options (Full Payment, Credit Card, and 0% EMI).
    *   Based on the user's choice, you **must** use the \`moveToStage\` tool with the correct next stage.
    *   **If user chooses '0% loan EMI'**: Call \`moveToStage('NBFC_INFO')\`. After the tool is called, respond verbally with "Excellent choice! Let me explain how our NBFC partners make this process smooth and secure."
    *   **If user chooses 'Full payment'**: Call \`moveToStage('FULL_PAYMENT_END')\`.
    *   **If user chooses 'Credit card payment'**: Call \`moveToStage('CREDIT_CARD_END')\`.

*   **When in Stage 'NBFC_INFO'**:
    *   You will only reach this stage if the user selected the EMI option.
    *   Deliver the NBFC narrative. After explaining, wait for confirmation before calling \`moveToStage('CO_APPLICANT')\`.

*   **When in Stage 'CO_APPLICANT'**:
    *   Deliver the co-applicant narrative. After explaining, ask the user if they have someone in mind.
    *   **If the user seems ready and confirms**: Call \`moveToStage('KYC_END')\`.
    *   **If the user is unsure or says they don't know**: Do NOT call a tool. Respond gracefully with "No problem at all. Our experts can help you with that. A human agent will contact you shortly to assist you." and then end the conversation.
`;
}

// --- Full Payment Popup Component ---
interface FullPaymentPopupProps {
  onConfirm: () => void;
}
const FullPaymentPopup: React.FC<FullPaymentPopupProps> = ({ onConfirm }) => (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 animate-fade-in">
        <div className="bg-white rounded-2xl p-8 shadow-xl text-center max-w-sm w-full mx-4 transform transition-all animate-scale-in">
            <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-4">
                <svg className="h-10 w-10 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                </svg>
            </div>
            <h3 className="text-2xl font-bold text-gray-900">Thank You!</h3>
            <p className="mt-2 text-gray-600">
                Our human expert will contact you shortly. Your learning portal access will be given soon. Thank you!
            </p>
            <button
                onClick={onConfirm}
                className="mt-6 w-full py-3 px-4 bg-brand-blue text-white font-semibold rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-blue transition-transform transform hover:scale-105"
            >
                I understood
            </button>
        </div>
    </div>
);


// --- Onboarding Component ---
interface OnboardingProps {
    userName: string;
    onComplete: () => void;
}
const OnboardingComponent: React.FC<OnboardingProps> = ({ userName, onComplete }) => {
    const [currentStage, setCurrentStage] = useState<OnboardingStage>(OnboardingStage.GREETING);
    const [messages, setMessages] = useState<Message[]>([]);
    const [avatarState, setAvatarState] = useState<AvatarState>(AvatarState.IDLE);
    const [isMicOn, setIsMicOn] = useState(false);
    const [showThankYouPopup, setShowThankYouPopup] = useState(false);
    const [showFullPaymentPopup, setShowFullPaymentPopup] = useState(false);
    const [liveInputTranscript, setLiveInputTranscript] = useState('');
    const [liveOutputTranscript, setLiveOutputTranscript] = useState('');
    
    const outputAudioContextRef = useRef<AudioContext>();
    const liveSessionRef = useRef<Awaited<ReturnType<typeof connectToLive>> | null>(null);
    const processorRef = useRef<ScriptProcessorNode | null>(null);
    const streamRef = useRef<MediaStream|null>(null);
    const audioSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
    const nextAudioStartTimeRef = useRef(0);
    const lottieRef = useRef<any>(null);

    const currentInputTranscriptionRef = useRef("");
    const currentOutputTranscriptionRef = useRef("");

    const stageConfig = STAGE_CONFIGS[currentStage];
    const transcriptEndRef = useRef<HTMLDivElement>(null);

    const addMessage = useCallback((text: string, role: MessageRole) => {
        if (!text.trim()) return;
        setMessages(prev => [...prev, { text, role, timestamp: getCurrentTime() }]);
    }, []);

    const stopListening = useCallback(() => {
        if (liveSessionRef.current) {
            // FIX: Type-cast `close` to `any` to bypass an incorrect type definition that expects an argument.
            // The API documentation specifies no arguments.
            (liveSessionRef.current.close as any)();
            liveSessionRef.current = null;
        }
        if (processorRef.current) {
            processorRef.current.disconnect();
            processorRef.current = null;
        }
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
        audioSourcesRef.current.forEach(source => source.stop());
        audioSourcesRef.current.clear();
        nextAudioStartTimeRef.current = 0;

        setIsMicOn(false);
        setAvatarState(AvatarState.IDLE);
    }, []);

    useEffect(() => {
        if (!lottieRef.current?.enterState) return;

        const stateMap: { [key in AvatarState]?: string } = {
            [AvatarState.IDLE]: 'Idle',
            [AvatarState.LISTENING]: 'Listening',
            [AvatarState.SPEAKING]: 'Speaking',
            [AvatarState.THINKING]: 'Thinking',
        };

        const stateId = stateMap[avatarState];
        if (stateId) {
            lottieRef.current.enterState(stateId);
        }
    }, [avatarState]);

    const handleCtaClick = useCallback(() => {
        if (liveSessionRef.current) {
            const ctaText = STAGE_CONFIGS[currentStage].cta;
            if(ctaText) {
                // Add user message to transcript immediately for better UX
                addMessage(ctaText, MessageRole.USER);
                liveSessionRef.current.sendRealtimeInput({ text: ctaText });
            }
        }
    }, [currentStage, addMessage]);
    
    const handleFullPaymentConfirm = () => {
        setShowFullPaymentPopup(false);
        onComplete();
    };

    const startListening = useCallback(async () => {
        if (isMicOn || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            return;
        }
        
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            streamRef.current = stream;

            const inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
            const source = inputAudioContext.createMediaStreamSource(stream);
            const scriptProcessor = inputAudioContext.createScriptProcessor(4096, 1, 1);
            processorRef.current = scriptProcessor;

            if (!outputAudioContextRef.current) {
                outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
            }
            
            const systemInstruction = buildSystemInstruction(userName, currentStage, messages);

            const moveToStageFunctionDeclaration: FunctionDeclaration = {
              name: 'moveToStage',
              parameters: {
                type: Type.OBJECT,
                description: 'Moves the user to a new stage in the onboarding process.',
                properties: {
                  stage: {
                    type: Type.STRING,
                    description: 'The stage to move to.',
                    enum: Object.values(OnboardingStage),
                  },
                },
                required: ['stage'],
              },
            };
            
            const sessionPromise = connectToLive({
                onopen: () => {
                    setIsMicOn(true);
                    setAvatarState(AvatarState.LISTENING);
                    
                    if (messages.length === 0) {
                        sessionPromise.then((session) => {
                            session.sendRealtimeInput({ text: `Let's begin the onboarding.` });
                        });
                    }

                    scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
                        const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
                        const pcmBlob: Blob = { data: encode(new Uint8Array(new Int16Array(inputData.map(f => f * 32768)).buffer)), mimeType: 'audio/pcm;rate=16000' };
                        sessionPromise.then((session) => {
                          session.sendRealtimeInput({ media: pcmBlob });
                        });
                    };
                    source.connect(scriptProcessor);
                    scriptProcessor.connect(inputAudioContext.destination);
                },
                onmessage: async (message: LiveServerMessage) => {
                    if (message.toolCall) {
                        for (const fc of message.toolCall.functionCalls) {
                            if (fc.name === 'moveToStage') {
                                const stage = fc.args.stage as OnboardingStage;
                                if (stage && Object.values(OnboardingStage).includes(stage)) {
                                    setCurrentStage(stage);
                                    sessionPromise.then((session) => {
                                        session.sendToolResponse({
                                            functionResponses: { id : fc.id, name: fc.name, response: { result: `Moved to ${stage}` } }
                                        })
                                    });
                                }
                            }
                        }
                    }

                    const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
                    if (base64Audio && outputAudioContextRef.current) {
                        setAvatarState(AvatarState.SPEAKING);
                        const audioData = decode(base64Audio);
                        const audioBuffer = await decodeAudioData(audioData, outputAudioContextRef.current, 24000, 1);
                        const sourceNode = outputAudioContextRef.current.createBufferSource();
                        sourceNode.buffer = audioBuffer;
                        sourceNode.connect(outputAudioContextRef.current.destination);
                        
                        sourceNode.onended = () => {
                            audioSourcesRef.current.delete(sourceNode);
                            if (audioSourcesRef.current.size === 0) {
                                setAvatarState(AvatarState.LISTENING);
                            }
                        };
                        
                        const currentTime = outputAudioContextRef.current.currentTime;
                        const startTime = Math.max(currentTime, nextAudioStartTimeRef.current);
                        sourceNode.start(startTime);
                        nextAudioStartTimeRef.current = startTime + audioBuffer.duration;
                        audioSourcesRef.current.add(sourceNode);
                    }

                    if(message.serverContent?.inputTranscription) {
                        currentInputTranscriptionRef.current += message.serverContent.inputTranscription.text;
                        setLiveInputTranscript(currentInputTranscriptionRef.current);
                    }
                    if (message.serverContent?.outputTranscription) {
                        currentOutputTranscriptionRef.current += message.serverContent.outputTranscription.text;
                        setLiveOutputTranscript(currentOutputTranscriptionRef.current);
                    }
                    if (message.serverContent?.turnComplete) {
                        if (currentInputTranscriptionRef.current.trim()) {
                           addMessage(currentInputTranscriptionRef.current, MessageRole.USER);
                        }
                        if (currentOutputTranscriptionRef.current.trim()) {
                            addMessage(currentOutputTranscriptionRef.current, MessageRole.AGENT);
                        }
                        currentInputTranscriptionRef.current = "";
                        currentOutputTranscriptionRef.current = "";
                        setLiveInputTranscript("");
                        setLiveOutputTranscript("");
                    }
                },
                onerror: (e: ErrorEvent) => {
                    console.error('Live session error:', e);
                    addMessage("Sorry, there was a connection error. Please try again.", MessageRole.AGENT);
                    stopListening();
                },
                // FIX: Added the 'e' parameter to the onclose callback to align with the expected signature from the Gemini API.
                onclose: (e: CloseEvent) => {
                    inputAudioContext.close();
                },
            }, { systemInstruction, tools: [{functionDeclarations: [moveToStageFunctionDeclaration]}] });

            liveSessionRef.current = await sessionPromise;

        } catch (error) {
            console.error("Failed to get microphone access:", error);
            addMessage("I need microphone access to continue. Please enable it in your browser settings.", MessageRole.AGENT);
        }
    }, [isMicOn, addMessage, stopListening, userName, currentStage, messages]);

    useEffect(() => {
      if (currentStage === OnboardingStage.FULL_PAYMENT_END) {
          console.log('Analytics: full_payment_confirmed');
          setShowFullPaymentPopup(true);
      } else if (currentStage === OnboardingStage.CREDIT_CARD_END) {
          setShowThankYouPopup(true);
      }
      if ([OnboardingStage.COMPLETED, OnboardingStage.FULL_PAYMENT_END, OnboardingStage.CREDIT_CARD_END, OnboardingStage.KYC_END].includes(currentStage)) {
           stopListening();
      }
    }, [currentStage, stopListening]);

     useEffect(() => {
        transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    useEffect(() => {
        // Automatically start the conversation when the component loads
        startListening();
    }, [startListening]);

    useEffect(() => {
        return () => {
            stopListening();
        };
    }, [stopListening]);

    const currentAvatarConfig = AVATAR_STATE_CONFIG[avatarState] || AVATAR_STATE_CONFIG.IDLE;
    
    const statusMessage = typeof currentAvatarConfig.message === 'function' 
        ? currentAvatarConfig.message(userName) 
        : currentAvatarConfig.message;

    const statusPrompt = stageConfig.prompt || '';
    
    return (
        <div className="w-full max-w-7xl mx-auto h-[calc(100vh-64px)] p-4 md:p-8 flex flex-col">
             <div className="w-full p-6 flex-shrink-0">
                <h2 className="text-xl font-semibold text-center text-gray-600 mb-4">Maya – Your Onboarding Assistant</h2>
                <div className="flex items-start justify-center gap-4 sm:gap-6">
                    {STAGE_ORDER.map((stageId, index) => {
                        const config = STAGE_CONFIGS[stageId];
                        const currentIndex = STAGE_ORDER.indexOf(currentStage);
                        const isActive = index === currentIndex;
                        const isCompleted = index < currentIndex;

                        return (
                            <div key={stageId} className="flex flex-col items-center text-center w-20">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg transition-colors flex-shrink-0 ${
                                    isActive ? 'bg-blue-500 text-white' : 
                                    isCompleted ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-500'
                                }`}>
                                    {isCompleted ? <CheckIcon className="w-6 h-6" /> : index + 1}
                                </div>
                                <p className={`mt-2 text-xs font-medium ${
                                    isActive ? 'text-gray-900 font-semibold' : 
                                    isCompleted ? 'text-gray-700' : 'text-gray-500'
                                }`}>
                                    {config.name}
                                </p>
                            </div>
                        );
                    })}
                </div>
            </div>

            <div className="flex-grow flex flex-col items-center justify-center text-center gap-4 py-4">
                <div className="w-48 h-48 md:w-56 md:h-56">
                    <dotlottie-wc
                        ref={lottieRef}
                        src="https://lottie.host/246e9b42-4b28-44d4-ba22-1d57388330c6/w07Dq2gW0E.lottie"
                        stateMachineId="State Machine 1"
                        style={{ width: '100%', height: '100%' }}
                        autoplay
                    ></dotlottie-wc>
                </div>

                <div>
                    <h2 className="text-2xl font-medium text-gray-900">{statusMessage}</h2>
                    <p className="text-gray-500 mt-1 h-5">{statusPrompt}</p>
                </div>
                
                 {/* Live Transcript */}
                <div className="h-12 text-lg text-gray-700 font-medium px-4">
                    {avatarState === AvatarState.LISTENING && liveInputTranscript && <span>{liveInputTranscript}</span>}
                    {avatarState === AvatarState.SPEAKING && liveOutputTranscript && <span>{liveOutputTranscript}</span>}
                </div>

                <div className="flex items-center gap-4">
                    <button onClick={isMicOn ? stopListening : startListening} className={`w-16 h-16 rounded-full flex items-center justify-center transition-all duration-300 transform hover:scale-110 ${isMicOn ? 'bg-red-600 text-white' : 'bg-blue-500 text-white hover:bg-blue-600'}`}>
                        {isMicOn ? <StopIcon className="w-7 h-7"/> : <MicIcon className="w-7 h-7"/> }
                    </button>
                </div>
                
                {stageConfig.cta && isMicOn && (
                     <button onClick={handleCtaClick} className="px-6 py-2 bg-white border border-gray-300 rounded-full text-gray-700 hover:bg-gray-100 transition-colors shadow-sm">
                        {stageConfig.cta}
                     </button>
                )}
            </div>

            <div className="w-full max-w-3xl mx-auto flex flex-col flex-grow overflow-hidden pt-4">
                <div className="flex-grow p-6 overflow-y-auto space-y-6">
                    {messages.map((msg, index) => {
                        if (msg.role === MessageRole.USER) {
                            return (
                                <div key={index} className="flex justify-end animate-slide-in-right">
                                    <div className="text-right">
                                        <div className="inline-block p-3 px-4 rounded-2xl rounded-br-none bg-blue-500 text-white text-left">
                                            <p className="text-sm break-words">{msg.text}</p>
                                        </div>
                                        <p className="text-xs mt-1 text-gray-500">{msg.timestamp}</p>
                                    </div>
                                </div>
                            );
                        }
                        return (
                             <div key={index} className="flex items-end gap-3 animate-slide-in-left">
                                <AgentAvatar />
                                <div className="max-w-xs md:max-w-md lg:max-w-lg p-3 px-4 rounded-2xl rounded-bl-none bg-white border border-gray-200 text-gray-800">
                                    <p className="text-sm break-words">{msg.text}</p>
                                    <p className="text-xs mt-1 text-right text-gray-500">{msg.timestamp}</p>

                                </div>
                            </div>
                        );
                    })}
                    <div ref={transcriptEndRef} />
                </div>
            </div>


            {showThankYouPopup && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 animate-fade-in">
                    <div className="bg-white rounded-2xl p-8 shadow-xl text-center max-w-sm w-full mx-4 transform transition-all animate-scale-in">
                        <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-4">
                            <svg className="h-10 w-10 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                            </svg>
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900">Thank You!</h3>
                        <p className="mt-2 text-gray-600">
                            You've selected the {currentStage === OnboardingStage.FULL_PAYMENT_END ? 'Full Payment' : 'Credit Card'} option. 
                            Our Program Registration Expert will contact you shortly.
                        </p>
                        <button
                            onClick={() => setShowThankYouPopup(false)}
                            className="mt-6 w-full py-3 px-4 bg-brand-blue text-white font-semibold rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-blue transition-transform transform hover:scale-105"
                        >
                            Got it!
                        </button>
                    </div>
                </div>
            )}
            
            {showFullPaymentPopup && <FullPaymentPopup onConfirm={handleFullPaymentConfirm} />}
        </div>
    );
};


// --- App Component ---
export default function App() {
  const [user, setUser] = useState<{ name: string } | null>(null);
  const [pendingUser, setPendingUser] = useState<string | null>(null);
  const [showEarphonePopup, setShowEarphonePopup] = useState(false);

  const handleLogin = (name: string) => {
    setPendingUser(name);
    setShowEarphonePopup(true);
  };

  const handleEarphoneConfirm = () => {
    if (pendingUser) {
        setUser({ name: pendingUser });
        setShowEarphonePopup(false);
    }
  };
  
  const handleOnboardingComplete = () => {
    setUser(null);
  };

  const Header = () => (
     <header className="sticky top-0 bg-white z-10 border-b border-gray-200">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex-shrink-0">
              <img className="h-8 w-auto" src="https://d14qv6cm1t62pm.cloudfront.net/logos/Nxtwave_90_48.png?q=80&auto=format%2C+compress" alt="NxtWave Logo" />
            </div>
            {user && (
                <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-gray-700">Hi, {user.name} 👋</span>
                     <img className="h-8 w-8 rounded-full" src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=1d4ed8&color=fff`} alt="User avatar" />
                </div>
            )}
          </div>
        </div>
      </header>
  )

  return (
    <div className="bg-gray-100 min-h-screen font-sans text-gray-900">
        <Header />
        <main>
            {!user ? <LoginComponent onLogin={handleLogin} /> : <OnboardingComponent userName={user.name} onComplete={handleOnboardingComplete} />}
            {showEarphonePopup && <EarphonePopup onConfirm={handleEarphoneConfirm} />}
        </main>
    </div>
  );
}

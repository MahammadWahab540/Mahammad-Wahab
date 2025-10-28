import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Stage, MessageRole, AvatarState } from './types';
import type { StageConfig, Message } from './types';
import { STAGE_CONFIGS, STAGE_ORDER, AVATAR_STATE_CONFIG } from './constants';
// Fix: Removed LiveSession import as it's not exported and added encode import.
import { generateSpeech, decode, decodeAudioData, connectToLive, generateTextResponse, encode } from './services/gemini';
import type { LiveServerMessage, Blob } from '@google/genai';

// --- Helper Functions ---
const getCurrentTime = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

const MicIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"></path>
    <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
    <line x1="12" y1="19" x2="12" y2="22"></line>
  </svg>
);

const SendIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="22" y1="2" x2="11" y2="13"></line>
        <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
    </svg>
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
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-blue focus:outline-none"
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
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-blue focus:outline-none"
              placeholder="Mobile Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 px-4 bg-brand-blue text-white font-semibold rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-blue transition-transform transform hover:scale-105"
          >
            Continue
          </button>
        </form>
      </div>
    </div>
  );
};


// --- Onboarding Component ---
interface OnboardingProps {
    userName: string;
}
const OnboardingComponent: React.FC<OnboardingProps> = ({ userName }) => {
    const [currentStage, setCurrentStage] = useState<Stage>(Stage.GREETING);
    const [messages, setMessages] = useState<Message[]>([]);
    const [avatarState, setAvatarState] = useState<AvatarState>(AvatarState.IDLE);
    const [isMicOn, setIsMicOn] = useState(false);
    const [inputValue, setInputValue] = useState('');
    const [showThankYouPopup, setShowThankYouPopup] = useState(false);
    
    const audioContextRef = useRef<AudioContext>();
    // Fix: Updated type for liveSessionRef to correctly infer from connectToLive return type.
    const liveSessionRef = useRef<Awaited<ReturnType<typeof connectToLive>> | null>(null);
    const processorRef = useRef<ScriptProcessorNode | null>(null);
    const streamRef = useRef<MediaStream|null>(null);

    const stageConfig = STAGE_CONFIGS[currentStage];
    const transcriptEndRef = useRef<HTMLDivElement>(null);

    const addMessage = useCallback((text: string, role: MessageRole) => {
        if (!text.trim()) return;
        setMessages(prev => [...prev, { text, role, timestamp: getCurrentTime() }]);
    }, []);

    const playAudio = useCallback(async (base64Audio: string) => {
        if (!audioContextRef.current) {
            // Fix: AudioContext constructor requires an options object. Added sampleRate.
            audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        }
        try {
            setAvatarState(AvatarState.SPEAKING);
            const audioData = decode(base64Audio);
            // Fix: Aligned function call with updated decodeAudioData signature.
            const audioBuffer = await decodeAudioData(audioData, audioContextRef.current, 24000, 1);
            const source = audioContextRef.current.createBufferSource();
            source.buffer = audioBuffer;
            source.connect(audioContextRef.current.destination);
            
            return new Promise<void>(resolve => {
                source.onended = () => {
                    setAvatarState(AvatarState.IDLE);
                    resolve();
                };
                source.start();
            });
        } catch (error) {
            console.error("Error playing audio:", error);
            setAvatarState(AvatarState.IDLE);
        }
    }, []);

    const speak = useCallback(async (text: string) => {
        addMessage(text, MessageRole.AGENT);
        const audio = await generateSpeech(text);
        if (audio) {
            await playAudio(audio);
        }
    }, [addMessage, playAudio]);

    const stopListening = useCallback(() => {
        if (liveSessionRef.current) {
            liveSessionRef.current.close();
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
        setIsMicOn(false);
        setAvatarState(AvatarState.IDLE);
    }, []);
    
    const processUserResponse = useCallback(async (text: string) => {
        addMessage(text, MessageRole.USER);
        stopListening();
        setAvatarState(AvatarState.THINKING);

        let nextStage = currentStage;
        const lowerCaseText = text.toLowerCase();
        
        // Fix: Reordered logic to check for general commands like 'summarize' first to avoid being skipped. This also resolves the type overlap error.
        if (lowerCaseText.includes("summarize") && (currentStage === Stage.GREETING || currentStage === Stage.PAYMENT_SELECTION)) {
            nextStage = Stage.FINAL_SUMMARY;
        } else if (currentStage === Stage.GREETING) {
            nextStage = Stage.PAYMENT_SELECTION;
        } else if (currentStage === Stage.PAYMENT_SELECTION) {
            if (lowerCaseText.includes("full")) nextStage = Stage.FULL_PAYMENT_END;
            else if (lowerCaseText.includes("credit")) nextStage = Stage.CREDIT_CARD_END;
            else if (lowerCaseText.includes("emi") || lowerCaseText.includes("loan")) nextStage = Stage.NBFC_INFO;
            else {
                 await speak("Sorry, I didn't catch that. Please choose Full Payment, Credit Card, or EMI loan.");
                 return;
            }
        } else if (currentStage === Stage.NBFC_INFO) {
            nextStage = Stage.CO_APPLICANT;
        } else if (currentStage === Stage.CO_APPLICANT) {
            nextStage = Stage.KYC_END;
        } else if (currentStage === Stage.KYC_END || currentStage === Stage.FULL_PAYMENT_END || currentStage === Stage.CREDIT_CARD_END) {
             nextStage = Stage.COMPLETED;
        } else {
             const aiResponse = await generateTextResponse(`The user said: "${text}". The current context is: ${stageConfig.name}. Please provide a helpful, brief response.`);
             await speak(aiResponse);
             return; // Don't change stage
        }
        
        setCurrentStage(nextStage);
    }, [currentStage, addMessage, stopListening, speak, stageConfig.name]);

    const handleSendText = useCallback(() => {
        if (inputValue.trim()) {
            processUserResponse(inputValue.trim());
            setInputValue('');
        }
    }, [inputValue, processUserResponse]);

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
            
            let lastTranscription = "";

            const sessionPromise = connectToLive({
                onopen: () => {
                    setIsMicOn(true);
                    setAvatarState(AvatarState.LISTENING);
                    scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
                        const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
                        const int16 = new Int16Array(inputData.length);
                        for (let i = 0; i < inputData.length; i++) {
                            int16[i] = inputData[i] * 32768;
                        }
                        // Fix: Used imported 'encode' function for robust base64 encoding.
                        const pcmBlob: Blob = { data: encode(new Uint8Array(int16.buffer)), mimeType: 'audio/pcm;rate=16000' };

                        sessionPromise.then((session) => {
                          session.sendRealtimeInput({ media: pcmBlob });
                        });
                    };
                    source.connect(scriptProcessor);
                    scriptProcessor.connect(inputAudioContext.destination);
                },
                // Fix: Updated onmessage logic to accumulate transcription and process on 'turnComplete' as 'isFinal' is not a valid property.
                onmessage: (message: LiveServerMessage) => {
                    if(message.serverContent?.inputTranscription) {
                        const text = message.serverContent.inputTranscription.text;
                        lastTranscription += text;
                    }
                    if (message.serverContent?.turnComplete) {
                        if (lastTranscription.trim()) {
                            processUserResponse(lastTranscription);
                        }
                        lastTranscription = "";
                    }
                },
                onerror: (e: ErrorEvent) => {
                    console.error('Live session error:', e);
                    stopListening();
                },
                onclose: () => {
                    inputAudioContext.close();
                },
            });

            liveSessionRef.current = await sessionPromise;

        } catch (error) {
            console.error("Failed to get microphone access:", error);
            addMessage("I need microphone access to continue. Please enable it in your browser settings.", MessageRole.AGENT);
        }
    }, [isMicOn, processUserResponse, stopListening, addMessage]);


    // Stage transition effect
    useEffect(() => {
        const handleStageChange = async () => {
            const config = STAGE_CONFIGS[currentStage];
            if (!config) return;

            let narrative = typeof config.narrative === 'function' ? config.narrative(userName) : config.narrative;
            
            if (narrative) {
                await speak(narrative);
            }
            if(config.validationPrompt) {
                 await speak(config.validationPrompt);
            }

            if (currentStage === Stage.FULL_PAYMENT_END || currentStage === Stage.CREDIT_CARD_END) {
                setShowThankYouPopup(true);
            }

            if (![Stage.COMPLETED, Stage.FULL_PAYMENT_END, Stage.CREDIT_CARD_END].includes(currentStage)) {
                startListening();
            } else {
                 stopListening();
            }
        };

        handleStageChange();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [currentStage, userName]);

     useEffect(() => {
        transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            stopListening();
        };
    }, [stopListening]);

    const currentAvatarConfig = AVATAR_STATE_CONFIG[avatarState] || AVATAR_STATE_CONFIG.IDLE;
    
    return (
        <div className="w-full max-w-7xl mx-auto h-[calc(100vh-64px)] p-4 md:p-8 flex flex-col gap-8">
            {/* Progress Bar Section */}
            <div className="w-full bg-white rounded-2xl p-6 shadow-md flex-shrink-0">
                <h3 className="font-semibold text-gray-800 mb-4 text-center">Onboarding Progress</h3>
                <div className="flex items-start">
                    {STAGE_ORDER.map((stageId, index) => {
                        const config = STAGE_CONFIGS[stageId];
                        const currentIndex = STAGE_ORDER.indexOf(currentStage);
                        const isActive = index === currentIndex;
                        const isCompleted = index < currentIndex;

                        return (
                            <React.Fragment key={stageId}>
                                <div className="flex flex-col items-center w-24 text-center">
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white transition-colors flex-shrink-0 text-lg ${
                                        isCompleted ? 'bg-brand-violet' : isActive ? 'bg-brand-blue animate-pulse' : 'bg-gray-300'
                                    }`}>
                                        {isCompleted ? <CheckIcon className="w-6 h-6" /> : index + 1}
                                    </div>
                                    <p className={`mt-2 text-xs font-medium ${
                                        isActive ? 'text-brand-blue' : isCompleted ? 'text-gray-900' : 'text-gray-500'
                                    }`}>
                                        {config.name}
                                    </p>
                                </div>

                                {index < STAGE_ORDER.length - 1 && (
                                    <div className={`flex-1 h-1 mt-5 rounded ${isCompleted ? 'bg-brand-violet' : 'bg-gray-200'}`}></div>
                                )}
                            </React.Fragment>
                        );
                    })}
                </div>
            </div>

            {/* Main Content Section */}
            <div className="flex-grow flex flex-col lg:flex-row gap-8 overflow-hidden">
                {/* Left Panel */}
                <div className="lg:w-1/3 flex flex-col items-center">
                     <div className="w-full bg-white rounded-2xl p-6 shadow-md flex flex-col items-center text-center">
                        <div className="relative">
                            <img src="https://picsum.photos/id/237/180" alt="Maya Avatar" className="w-32 h-32 md:w-44 md:h-44 rounded-full object-cover"/>
                            {/* Fix: Replaced 'ring-4' with 'border-4' and invalid 'ringColor' style prop with 'borderColor' to fix the error and achieve the desired visual effect. */}
                            <div
                                className={`absolute inset-0 rounded-full border-4 animate-glow-pulse`}
                                style={{ 
                                    borderColor: currentAvatarConfig.color,
                                    animation: avatarState === 'LISTENING' || avatarState === 'SPEAKING' ? 'glow-pulse 1.5s ease-in-out infinite' : 'none',
                                    boxShadow: `0 0 20px 5px ${currentAvatarConfig.color}`
                                }}
                            />
                        </div>
                        <h2 className="text-xl font-medium text-gray-800 mt-4">Maya</h2>
                        <p className="text-sm text-gray-500">{currentAvatarConfig.message}</p>
                    </div>
                </div>

                {/* Right Panel */}
                <div className="lg:w-2/3 flex flex-col bg-white rounded-2xl shadow-md overflow-hidden h-full">
                    <div className="flex-grow p-6 overflow-y-auto bg-slate-50">
                        <div className="space-y-4">
                            {messages.map((msg, index) => (
                                <div key={index} className={`flex items-end gap-3 ${ msg.role === MessageRole.USER ? 'justify-end animate-slide-in-right' : 'animate-slide-in-left' }`}>
                                    {msg.role === MessageRole.AGENT && <img src="https://picsum.photos/id/237/40" alt="Agent" className="w-10 h-10 rounded-full flex-shrink-0"/>}
                                    <div className={`max-w-xs md:max-w-md lg:max-w-lg p-3 px-4 rounded-2xl shadow-sm ${
                                        msg.role === MessageRole.USER 
                                        ? 'bg-brand-blue text-white rounded-br-none' 
                                        : 'bg-white text-gray-800 rounded-bl-none border'
                                    }`}>
                                        <p className="text-sm break-words">{msg.text}</p>
                                        <p className="text-xs mt-1 text-right opacity-70">{msg.timestamp}</p>
                                    </div>
                                </div>
                            ))}
                            <div ref={transcriptEndRef} />
                        </div>
                    </div>
                    <div className="p-4 bg-white border-t border-gray-200">
                        <div className="relative">
                            <input
                                type="text"
                                placeholder="Type your response..."
                                className="w-full py-3 pl-4 pr-28 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-blue focus:outline-none transition-shadow focus:shadow-md"
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                onKeyDown={(e) => { if(e.key === 'Enter') handleSendText(); }}
                            />
                             <div className="absolute inset-y-0 right-3 flex items-center gap-2">
                                 <button onClick={isMicOn ? stopListening : startListening} className={`p-2 rounded-full transition-colors ${isMicOn ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                                    <MicIcon className="w-5 h-5"/>
                                 </button>
                                 {inputValue && (
                                     <button onClick={handleSendText} className="p-2 rounded-full bg-brand-blue text-white hover:bg-blue-600 transition-colors transform hover:scale-110">
                                         <SendIcon className="w-5 h-5"/>
                                     </button>
                                 )}
                             </div>
                        </div>
                    </div>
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
                            You've selected the {currentStage === Stage.FULL_PAYMENT_END ? 'Full Payment' : 'Credit Card'} option. 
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
        </div>
    );
};


// --- App Component ---
export default function App() {
  const [user, setUser] = useState<{ name: string } | null>(null);

  const handleLogin = (name: string) => {
    setUser({ name });
  };
  
  const Header = () => (
     <header className="sticky top-0 bg-white shadow-sm z-10">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex-shrink-0">
              <img className="h-8 w-auto" src="https://nxtwave-website-media-files.s3.ap-south-1.amazonaws.com/images/logo/Nxtwave_logo_1.svg" alt="NxtWave Logo" />
            </div>
            {user && (
                <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-gray-700">Hi, {user.name} 👋</span>
                     <img className="h-8 w-8 rounded-full" src="https://picsum.photos/id/433/32" alt="User avatar" />
                </div>
            )}
          </div>
        </div>
      </header>
  )

  return (
    <div className="bg-gradient-to-br from-[#EEF2FF] to-[#F9FAFB] min-h-screen font-sans text-gray-800">
        <Header />
        <main>
            {!user ? <LoginComponent onLogin={handleLogin} /> : <OnboardingComponent userName={user.name} />}
        </main>
    </div>
  );
}
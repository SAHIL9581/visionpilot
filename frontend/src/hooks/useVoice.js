import { useState, useRef, useCallback } from "react";

export function useVoice({ onResult, onError }) {
        const [listening, setListening] = useState(false);
        const [transcript, setTranscript] = useState("");
        const recognitionRef = useRef(null);

        const startListening = useCallback(() => {
                // Check for browser support
                const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition || window.mozSpeechRecognition || window.msSpeechRecognition;

                if (!SpeechRecognition) {
                        onError?.("Speech recognition not supported. Use Chrome or Edge.");
                        return;
                }

                // Stop any existing session first
                if (recognitionRef.current) {
                        recognitionRef.current.stop();
                }

                const recognition = new SpeechRecognition();
                recognition.continuous = false;
                recognition.interimResults = true;
                recognition.lang = "en-US";
                recognition.maxAlternatives = 1;

                recognition.onstart = () => {
                        setListening(true);
                        setTranscript("");
                };

                recognition.onend = () => {
                        setListening(false);
                };

                recognition.onresult = (e) => {
                        const result = Array.from(e.results)
                                .map((r) => r[0].transcript)
                                .join("");
                        setTranscript(result);
                        if (e.results[e.results.length - 1].isFinal) {
                                onResult?.(result);
                        }
                };

                recognition.onerror = (e) => {
                        setListening(false);
                        if (e.error === "not-allowed") {
                                onError?.("Microphone permission denied. Please allow mic access.");
                        } else if (e.error === "no-speech") {
                                onError?.("No speech detected. Try again.");
                        } else {
                                onError?.(e.error);
                        }
                };

                recognitionRef.current = recognition;
                try {
                        recognition.start();
                } catch (err) {
                        setListening(false);
                        onError?.("Could not start microphone: " + err.message);
                }
        }, [onResult, onError]);

        const stopListening = useCallback(() => {
                recognitionRef.current?.stop();
                setListening(false);
        }, []);

        const toggleListening = useCallback(() => {
                if (listening) {
                        stopListening();
                } else {
                        startListening();
                }
        }, [listening, startListening, stopListening]);

        return { listening, transcript, startListening, stopListening, toggleListening };
}

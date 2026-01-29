import { useRef, useState, useCallback } from 'react';

export const useRecorder = () => {
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const [isRecording, setIsRecording] = useState(false);
    const chunksRef = useRef<Blob[]>([]);

    const startRecording = useCallback((canvas: HTMLCanvasElement) => {
        chunksRef.current = [];

        // Capture canvas stream (30FPS)
        const stream = canvas.captureStream(30);

        // Attempt to add Audio from microphone
        navigator.mediaDevices.getUserMedia({ audio: true }).then(audioStream => {
            // Combine streams
            audioStream.getTracks().forEach(track => stream.addTrack(track));

            const options = { mimeType: 'video/webm; codecs=vp9' };
            if (!MediaRecorder.isTypeSupported(options.mimeType)) {
                console.warn('VP9 not supported, falling back to default');
                // Try standard webm
            }

            const recorder = new MediaRecorder(stream); // options might fail on some browsers if too specific

            recorder.ondataavailable = (e) => {
                if (e.data.size > 0) {
                    chunksRef.current.push(e.data);
                }
            };

            recorder.onstop = () => {
                const blob = new Blob(chunksRef.current, { type: 'video/webm' });
                const url = URL.createObjectURL(blob);

                // Auto-download for prototype (or show preview)
                const a = document.createElement('a');
                a.href = url;
                a.download = `recording-${Date.now()}.webm`;
                a.click();
                window.URL.revokeObjectURL(url);
            };

            recorder.start();
            mediaRecorderRef.current = recorder;
            setIsRecording(true);
        }).catch(err => {
            console.error("Error accessing microphone:", err);
            // Fallback to video only?
        });
    }, []);

    const stopRecording = useCallback(() => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
        }
    }, []);

    return { isRecording, startRecording, stopRecording };
};

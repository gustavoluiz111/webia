import { Camera, Video, Square } from 'lucide-react';
import clsx from 'clsx';

interface CaptureButtonProps {
    isRecording: boolean;
    onStartRecording: () => void;
    onStopRecording: () => void;
    onTakePhoto: () => void;
}

export const CaptureButton = ({ isRecording, onStartRecording, onStopRecording, onTakePhoto }: CaptureButtonProps) => {
    return (
        <div style={{
            position: 'absolute',
            bottom: '120px',
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            gap: '24px',
            zIndex: 20
        }}>
            {/* Photo Button */}
            {!isRecording && (
                <button
                    onClick={onTakePhoto}
                    className="glass-panel"
                    style={{
                        width: '64px',
                        height: '64px',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: '2px solid white'
                    }}
                >
                    <Camera size={28} />
                </button>
            )}

            {/* Video Button */}
            <button
                onClick={isRecording ? onStopRecording : onStartRecording}
                className={clsx("glass-panel", isRecording && "recording-pulse")}
                style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: isRecording ? 'rgba(255,0,0,0.5)' : 'rgba(255,255,255,0.1)',
                    border: isRecording ? '2px solid red' : '2px solid white'
                }}
            >
                {isRecording ? <Square fill="white" size={24} /> : <Video size={28} />}
            </button>
            <style>{`
                @keyframes pulse {
                    0% { box-shadow: 0 0 0 0 rgba(255, 0, 0, 0.4); }
                    70% { box-shadow: 0 0 0 10px rgba(255, 0, 0, 0); }
                    100% { box-shadow: 0 0 0 0 rgba(255, 0, 0, 0); }
                }
                .recording-pulse {
                    animation: pulse 2s infinite;
                }
            `}</style>
        </div>
    );
};

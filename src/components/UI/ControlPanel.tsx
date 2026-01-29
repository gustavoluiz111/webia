import clsx from "clsx";

interface ControlPanelProps {
    onSelectFace: (url: string) => void;
    selectedFace: string | null;
    faces: { id: string; name: string; url: string; }[];
}

export const ControlPanel = ({ onSelectFace, selectedFace, faces }: ControlPanelProps) => {
    return (
        <div className="glass-panel" style={{
            position: 'absolute',
            bottom: '20px',
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '16px',
            display: 'flex',
            gap: '12px',
            zIndex: 10
        }}>
            {faces.map((face) => (
                <button
                    key={face.id}
                    onClick={() => onSelectFace(face.url)}
                    className={clsx(
                        "face-button",
                        selectedFace === face.url && "selected"
                    )}
                    style={{
                        width: '80px',
                        height: '80px',
                        borderRadius: '50%',
                        border: selectedFace === face.url ? '3px solid #00f3ff' : '2px solid rgba(255,255,255,0.2)',
                        overflow: 'hidden',
                        background: selectedFace === face.url ? 'linear-gradient(135deg, #1a1a2e, #0f3460)' : '#000',
                        color: '#fff',
                        fontSize: '10px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexDirection: 'column',
                        transform: selectedFace === face.url ? 'scale(1.1)' : 'scale(1)',
                        boxShadow: selectedFace === face.url ? '0 0 20px rgba(0, 243, 255, 0.6)' : 'none',
                        transition: 'all 0.3s ease'
                    }}
                >
                    {/* We would put an image preview here */}
                    <span style={{ fontWeight: selectedFace === face.url ? 'bold' : 'normal' }}>{face.name}</span>
                </button>
            ))}
        </div>
    );
};

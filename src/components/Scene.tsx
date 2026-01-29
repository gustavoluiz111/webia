import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useRef, useState, useCallback } from "react";
import Webcam from "react-webcam";
import { getFaceLandmarker } from "../utils/faceLandmarker";
import { type FaceLandmarker, type FaceLandmarkerResult } from "@mediapipe/tasks-vision";
import { FaceMesh } from "./FaceMesh";
import { PerspectiveCamera } from "@react-three/drei";
import { ControlPanel } from "./UI/ControlPanel";
import { UploadZone } from "./UI/UploadZone";
import { CaptureButton } from "./UI/CaptureButton";
import { useRecorder } from "../hooks/useRecorder";
// import * as THREE from 'three';

const DEFAULT_FACES = [
    { id: 'neymar', name: 'Neymar Jr', url: '/textures/neymar.jpg' },
    { id: 'messi', name: 'Messi', url: '/textures/messi.jpg' },
    { id: 'cr7', name: 'CR7', url: '/textures/cr7.jpg' },
    { id: 'mbappe', name: 'Mbappé', url: '/textures/mbappe.jpg' },
    { id: 'vinijr', name: 'Vini Jr', url: '/textures/vinijr.jpg' },
];

export const Scene = () => {
    const webcamRef = useRef<Webcam>(null);
    const [loaded, setLoaded] = useState(false);
    const [selectedFace, setSelectedFace] = useState<string | null>(null);

    const [faces, setFaces] = useState(DEFAULT_FACES);

    const landmarkerRef = useRef<FaceLandmarker | null>(null);
    const facesRef = useRef<FaceLandmarkerResult | null>(null);

    // Recorder
    const { isRecording, startRecording, stopRecording } = useRecorder();
    // Reference to the Canvas Element is needed for recording.
    // We can get it via a ref on the parent div or simpler: use an ID or callback ref.
    // However, R3F Canvas creates the canvas. We can get it via ref.
    // const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const init = async () => {
            landmarkerRef.current = await getFaceLandmarker();
            setLoaded(true);
        };
        init();
    }, []);

    const handleUpload = useCallback((url: string, name: string) => {
        const newFace = { id: `custom-${Date.now()}`, name, url };
        setFaces(prev => [...prev, newFace]);
        setSelectedFace(url);
    }, []);

    const handleStartRecording = useCallback(() => {
        const canvas = document.querySelector('canvas'); // Simple way to grab the R3F canvas
        if (canvas) {
            startRecording(canvas);
        }
    }, [startRecording]);

    const handleTakePhoto = useCallback(() => {
        const canvas = document.querySelector('canvas');
        if (canvas) {
            const url = canvas.toDataURL('image/png');
            const a = document.createElement('a');
            a.href = url;
            a.download = `photo-${Date.now()}.png`;
            a.click();
        }
    }, []);

    // Note: We can't use useFrame outside of Canvas. 
    // We need a separate component for the loop or handle it differently.
    // Correct approach: Webcam is DOM, Canvas is WebGL overlay.
    // The detection loop should run in a requestAnimationFrame outside React render cycle if possible, 
    // or inside a component within Canvas if we pass the video element.

    // Let's restructure:
    // 1. WebcamRender: Handles the webcam and detection loop.
    // 2. Scene3D: The R3F Canvas.

    return (
        <div className="full-screen">
            {/* The webcam is hidden visually but used for input. 
                Wait, if we hide it, we need to draw the video FEEDS into the Canvas as a background?
                Currently `Scene.tsx` shows Webcam at zIndex 0 and Canvas at zIndex 1.
                CaptureStream on Canvas only captures the 3D overlay, NOT the webcam background if it's a separate DOM element!
                
                FIX: We need to render the Webcam feed INSIDE the 3D scene as a texture on a plane for the recording to capture both.
                
                For now, let's keep it simple: The user asked for "Capture".
                Capturing just the mesh is useless.
                Capturing DOM + Canvas is hard (html2canvas is slow).
                
                Best approach: Render Video on a Plane in R3F behind the face.
            */}

            <BackgroundVideo />

            {/* Actual Webcam for inputs (hidden/zero opacity) */}
            <Webcam
                ref={webcamRef}
                style={{
                    position: "absolute",
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    zIndex: -1,
                    opacity: 0, // Hide, we render in 3D
                    pointerEvents: 'none'
                }}
            />

            {loaded && (
                <>
                    <div style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", zIndex: 1 }}>
                        <Canvas
                            gl={{ preserveDrawingBuffer: true }} // Needed for screenshots
                        >
                            <PerspectiveCamera makeDefault position={[0, 0, 5]} />
                            <ambientLight />
                            <pointLight position={[10, 10, 10]} />
                            <DetectionLoop webcamRef={webcamRef} landmarkerRef={landmarkerRef} facesRef={facesRef} />
                            <VideoPlane webcamRef={webcamRef} />
                            <FaceMesh facesRef={facesRef} textureUrl={selectedFace} />
                        </Canvas>
                    </div>
                    <UploadZone onUpload={handleUpload} />
                    <ControlPanel faces={faces} onSelectFace={setSelectedFace} selectedFace={selectedFace} />
                    <CaptureButton
                        isRecording={isRecording}
                        onStartRecording={handleStartRecording}
                        onStopRecording={stopRecording}
                        onTakePhoto={handleTakePhoto}
                    />
                </>
            )}

            {!loaded && <div className="glass-panel" style={{ position: 'absolute', padding: '20px' }}>Loading AI Models...</div>}
        </div>
    );
};

// ... helpers ...

const VideoPlane = ({ webcamRef }: any) => {
    const [aspect, setAspect] = useState(1.77); // Default 16/9

    useFrame(() => {
        if (webcamRef.current?.video?.readyState === 4) {
            const { videoWidth, videoHeight } = webcamRef.current.video;
            const newAspect = videoWidth / videoHeight;
            if (newAspect && Math.abs(newAspect - aspect) > 0.01) {
                setAspect(newAspect);
            }
        }
    });

    return (
        <mesh position={[0, 0, -10]}>
            <planeGeometry args={[10 * aspect, 10]} />
            <meshBasicMaterial>
                {webcamRef.current?.video && <videoTexture attach="map" args={[webcamRef.current.video]} />}
            </meshBasicMaterial>
        </mesh>
    )
}

// Just a placeholder to avoid breaking the "BackgroundVideo" call above, 
// though I replaced the logic to use VideoPlane inside Canvas.
const BackgroundVideo = () => null;


// Helper component to run the loop inside the Canvas context (sync with framerate)
const DetectionLoop = ({ webcamRef, landmarkerRef, facesRef }: any) => {
    useFrame(() => {
        if (
            landmarkerRef.current &&
            webcamRef.current &&
            webcamRef.current.video &&
            webcamRef.current.video.readyState === 4
        ) {
            const video = webcamRef.current.video;
            const nowInMs = Date.now();
            const results = landmarkerRef.current.detectForVideo(video, nowInMs);
            facesRef.current = results;
        }
    });
    return null;
}

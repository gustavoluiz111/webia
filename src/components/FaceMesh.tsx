import { useFrame } from "@react-three/fiber";
import { useRef, useMemo, useState, Suspense } from "react";
import * as THREE from "three";
import Delaunator from "delaunator";
import { useTexture } from "@react-three/drei";
import { generateAlphaMask } from "../utils/textures";

// Generate mask once to avoid re-creation
const ALPHA_MASK_URL = generateAlphaMask();

export const FaceMesh = ({ facesRef, textureUrl }: any) => {
    const meshRef = useRef<THREE.Mesh>(null);
    const [initialized, setInitialized] = useState(false);

    // Create geometry for 478 points
    const geometry = useMemo(() => {
        const geo = new THREE.BufferGeometry();
        const positions = new Float32Array(478 * 3);
        const uvs = new Float32Array(478 * 2);
        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
        return geo;
    }, []);

    useFrame(({ viewport }) => {
        if (facesRef.current && facesRef.current.faceLandmarks && facesRef.current.faceLandmarks.length > 0) {
            const landmarks = facesRef.current.faceLandmarks[0];
            const positions = meshRef.current!.geometry.attributes.position.array as Float32Array;
            const uvs = meshRef.current!.geometry.attributes.uv.array as Float32Array;

            // Update positions
            for (let i = 0; i < landmarks.length; i++) {
                // Map to viewport
                const x = (landmarks[i].x - 0.5) * -viewport.width;
                const y = -(landmarks[i].y - 0.5) * viewport.height;
                const z = -landmarks[i].z * 10;

                positions[i * 3] = x;
                positions[i * 3 + 1] = y;
                positions[i * 3 + 2] = z;
            }
            meshRef.current!.geometry.attributes.position.needsUpdate = true;
            meshRef.current!.geometry.computeVertexNormals();

            // Initialize indices and UVs once (on first valid tracking)
            if (!initialized) {
                // 1. Transform landmarks to 2D array for Delaunator
                const points2D = landmarks.map((l: any) => [l.x, l.y]);

                const delaunay = Delaunator.from(points2D);
                const indices = Array.from(delaunay.triangles) as number[];
                meshRef.current!.geometry.setIndex(indices);

                // 3. Lock UVs based on this frame (canonical pose assumption)
                for (let i = 0; i < landmarks.length; i++) {
                    uvs[i * 2] = landmarks[i].x;
                    uvs[i * 2 + 1] = 1.0 - landmarks[i].y; // Flip Y
                }
                meshRef.current!.geometry.attributes.uv.needsUpdate = true;

                setInitialized(true);
            }
        }
    });

    return (
        <mesh ref={meshRef} geometry={geometry}>
            <Suspense fallback={<meshStandardMaterial color="gray" wireframe />}>
                {textureUrl ? (
                    <FaceMaterial url={textureUrl} />
                ) : (
                    <meshStandardMaterial
                        color="white"
                        wireframe={true}
                        side={THREE.DoubleSide}
                        transparent
                        opacity={0.3}
                    />
                )}
            </Suspense>
        </mesh>
    );
};

const FaceMaterial = ({ url }: { url: string }) => {
    const texture = useTexture(url);
    const alphaMap = useTexture(ALPHA_MASK_URL);

    return (
        <meshStandardMaterial
            map={texture}
            alphaMap={alphaMap}
            transparent
            opacity={1.0} // Control actual opacity via alpha mask
            side={THREE.DoubleSide}
            roughness={0.5}
            metalness={0.1}
        />
    );
}

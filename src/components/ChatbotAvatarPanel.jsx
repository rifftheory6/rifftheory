import { useRef, useEffect, Suspense, useState, useMemo } from "react";
import { useGLTF, useAnimations } from "@react-three/drei";
import { Canvas, createPortal, useLoader, useThree } from "@react-three/fiber";
import * as THREE from "three";
import Barra from "./Barra";
import AccessoryButton from "../AccessoryButton";

const THONIC_MODEL_PATH = "/3d_models/low_poly_textured_thonic_breathing.glb";

const accessory_data = {
    thonic: {
        path: "/3d_models/accessories/low_poly_textured_thonic.glb",
        wearOn: "mixamorigHead",
        position: [0, 0.1, 0],
        rotation: [0, -1.5, 0],
        scale: 0.5
    }
}

function Accessory({ path, wearOn, scene, position, rotation, scale}) {
    const { scene: accScene } = useGLTF(path);
    const target = scene.getObjectByName(wearOn);
    const cloned = useMemo(() => accScene.clone(), [accScene]);

    if (!target) return null;

    return createPortal(
        <primitive object={cloned} position={position} rotation={rotation} scale={scale}/>,
        target
    );
}

export function ThonicModel({ accessories }) {
    const group = useRef();
    const { scene, nodes, animations } = useGLTF(THONIC_MODEL_PATH);
    const { actions } = useAnimations(animations, group);
    const { scene: rootScene } = useThree();
    const texture = useLoader(THREE.TextureLoader, "/background.jpg");

    useEffect(() => {
        texture.colorSpace = THREE.SRGBColorSpace;
        rootScene.background = texture;
    }, [rootScene, texture]);

    useEffect(() => {
        if (actions) {
            actions["Armature|mixamo.com|Layer0"]?.play();
        }
    }, [actions]);

    return (
        <>
            <primitive object={scene} ref={group} />
            {Object.entries(accessories).map(([k, visible]) =>
                visible && (
                    <Accessory
                        key={k}
                        path={accessory_data[k].path}
                        wearOn={accessory_data[k].wearOn}
                        scene={scene}
                        position={accessory_data[k].position}
                        rotation={accessory_data[k].rotation}
                        scale={accessory_data[k].scale}
                    />
                )
            )}
        </>
    );
}

export default function ChatbotAvatarPanel() {
    const [accessories, setAccessories] = useState({
        thonic: false
    });

    function setAccessoryVisibility(name, visible) {
        setAccessories(prev => ({
            ...prev,
            [name]: visible
        }));
    }

    return (
        <div>
            <Barra titulo="Thonic" />
            <div style={{
                display: "grid",
                gridTemplateColumns: "1fr 2fr",
                width: "100%",
                height: "1024px",
                backgroundColor: "white",
                borderRadius: "10px",
                padding: "25px"
            }}>
                <div>
                    <h3>Acessórios</h3>
                    <AccessoryButton
                        setAccessoryVisibility={setAccessoryVisibility}
                        name="thonic"
                        accessories={accessories}
                        cameraPos={[1, 0, 0]}
                        path="/3d_models/accessories/low_poly_textured_thonic.glb"
                    />
                </div>
                <div>
                    <h3>Personagem</h3>
                    <div style={{
                        position: "relative",
                        width: "100%",
                        height: "100%"
                    }}>
                        <Canvas style={{
                            position: "absolute",
                            width: "100%",
                            height: "100%"
                        }} camera={{
                            position: [0, 1, 1.5]
                        }}>
                            <ambientLight intensity={2} />
                            <directionalLight position={[1, 1, 1]} intensity={4} />
                            <Suspense fallback={null}>
                                <ThonicModel accessories={accessories} />
                            </Suspense>
                        </Canvas>
                    </div>
                </div>
            </div>
        </div>
    );
}

useGLTF.preload(THONIC_MODEL_PATH);

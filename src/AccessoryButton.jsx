import { useGLTF } from "@react-three/drei";
import { Canvas, createPortal } from "@react-three/fiber";
import { Suspense, useState, useRef, useEffect } from "react";

export default function AccessoryButton({ setAccessoryVisibility, name, accessories, cameraPos, path }) {
    const { scene, nodes } = useGLTF(path);
    
    return (
        <button style={{
            position: "relative",
            width: "64px",
            height: "64px",
            border: `2px solid ${accessories[name] ? "rgb(72, 72, 255)" : "rgb(208, 222, 255)"}`,
            borderRadius: "10px",
            margin: "5px"
        }} onClick={() => setAccessoryVisibility(name, !accessories[name])}>
            <Canvas style={{
                width: "100%",
                height: "100%"
            }} camera={{
                position: cameraPos
            }}>
                <ambientLight intensity={1}/>
                <directionalLight intensity={2} position={[1, 1, 1]}/>
                <Suspense>
                    <primitive object={scene}/>
                </Suspense>
            </Canvas>
        </button>
    )
}
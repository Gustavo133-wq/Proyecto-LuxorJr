import React, { useRef, useEffect } from "react";
import * as THREE from "three";

const RobotArm3D = ({ mano = 0, codo = 0, hombro = 0 }) => {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const rendererRef = useRef(null);
  const cameraRef = useRef(null);
  const robotPartsRef = useRef({});
  const animationFrameRef = useRef(null);
  const isInitializedRef = useRef(false);

  useEffect(() => {
    if (!mountRef.current || isInitializedRef.current) return;

    if (mountRef.current) {
      mountRef.current.innerHTML = "";
    }

    isInitializedRef.current = true;

    // Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0a0a);
    sceneRef.current = scene;

    // Camera setup
    const camera = new THREE.PerspectiveCamera(75, 400 / 300, 0.1, 1000);
    camera.position.set(8, 4, 6);
    camera.lookAt(2, 1, 0);
    cameraRef.current = camera;

    // Renderer setup with better settings
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(400, 300);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x0a0a0a);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    rendererRef.current = renderer;

    // Advanced lighting setup
    const ambientLight = new THREE.AmbientLight(0x2a2a3a, 0.3);
    scene.add(ambientLight);

    const mainLight = new THREE.DirectionalLight(0xffffff, 1.5);
    mainLight.position.set(10, 15, 8);
    mainLight.castShadow = true;
    mainLight.shadow.mapSize.width = 2048;
    mainLight.shadow.mapSize.height = 2048;
    mainLight.shadow.camera.near = 0.5;
    mainLight.shadow.camera.far = 50;
    scene.add(mainLight);

    // Rim lighting
    const rimLight1 = new THREE.DirectionalLight(0x4a9eff, 0.6);
    rimLight1.position.set(-8, 5, -5);
    scene.add(rimLight1);

    const rimLight2 = new THREE.DirectionalLight(0xff6b35, 0.4);
    rimLight2.position.set(5, -3, 8);
    scene.add(rimLight2);

    // Accent lighting
    const accentLight = new THREE.PointLight(0x00ff88, 0.8, 20);
    accentLight.position.set(-3, 6, 4);
    scene.add(accentLight);

    // Enhanced ground with grid pattern
    const groundGeometry = new THREE.PlaneGeometry(25, 25, 50, 50);
    const groundMaterial = new THREE.MeshStandardMaterial({
      color: 0x1a1a1a,
      metalness: 0.8,
      roughness: 0.4,
      transparent: true,
      opacity: 0.4,
    });

    // Add grid effect to ground
    const vertices = groundGeometry.attributes.position.array;
    for (let i = 0; i < vertices.length; i += 3) {
      const x = vertices[i];
      const z = vertices[i + 2];
      if (Math.abs(x % 1) < 0.05 || Math.abs(z % 1) < 0.05) {
        vertices[i + 1] = 0.02; // Slight elevation for grid lines
      }
    }
    groundGeometry.attributes.position.needsUpdate = true;
    groundGeometry.computeVertexNormals();

    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.1;
    ground.receiveShadow = true;
    scene.add(ground);

    // Enhanced Robot base with details
    const baseMainGeometry = new THREE.CylinderGeometry(1.2, 1.5, 0.8, 24);
    const baseMaterial = new THREE.MeshStandardMaterial({
      color: 0x2c3e50,
      metalness: 0.8,
      roughness: 0.2,
      envMapIntensity: 1.0,
    });
    const baseMain = new THREE.Mesh(baseMainGeometry, baseMaterial);
    baseMain.position.y = 0.4;
    baseMain.castShadow = true;
    baseMain.receiveShadow = true;
    scene.add(baseMain);

    // Base details - rings
    for (let i = 0; i < 3; i++) {
      const ringGeometry = new THREE.TorusGeometry(1.1 + i * 0.1, 0.03, 8, 16);
      const ringMaterial = new THREE.MeshStandardMaterial({
        color: 0x34495e,
        metalness: 0.9,
        roughness: 0.1,
      });
      const ring = new THREE.Mesh(ringGeometry, ringMaterial);
      ring.position.y = 0.2 + i * 0.15;
      ring.rotation.x = Math.PI / 2;
      scene.add(ring);
    }

    // Base pivot point for shoulder rotation
    const shoulderPivot = new THREE.Group();
    shoulderPivot.position.y = 0.8;
    scene.add(shoulderPivot);

    // Enhanced shoulder joint with details
    const shoulderJointMain = new THREE.SphereGeometry(0.35, 24, 24);
    const shoulderJointMaterial = new THREE.MeshStandardMaterial({
      color: 0x34495e,
      metalness: 0.9,
      roughness: 0.1,
    });
    const shoulderJoint = new THREE.Mesh(
      shoulderJointMain,
      shoulderJointMaterial
    );
    shoulderJoint.castShadow = true;
    shoulderPivot.add(shoulderJoint);

    // Shoulder joint bolts
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const boltGeometry = new THREE.CylinderGeometry(0.02, 0.02, 0.06, 8);
      const boltMaterial = new THREE.MeshStandardMaterial({
        color: 0x95a5a6,
        metalness: 1.0,
        roughness: 0.0,
      });
      const bolt = new THREE.Mesh(boltGeometry, boltMaterial);
      bolt.position.x = Math.cos(angle) * 0.3;
      bolt.position.z = Math.sin(angle) * 0.3;
      bolt.rotation.x = Math.PI / 2;
      shoulderJoint.add(bolt);
    }

    // Enhanced shoulder segment with panels
    const shoulderMainGeometry = new THREE.CylinderGeometry(
      0.18,
      0.24,
      3.0,
      16
    );
    const shoulderMaterial = new THREE.MeshStandardMaterial({
      color: 0xf39c12,
      metalness: 0.7,
      roughness: 0.3,
      envMapIntensity: 0.8,
    });
    const shoulderSegment = new THREE.Mesh(
      shoulderMainGeometry,
      shoulderMaterial
    );
    shoulderSegment.rotation.z = Math.PI / 2;
    shoulderSegment.position.x = 1.5;
    shoulderSegment.castShadow = true;
    shoulderPivot.add(shoulderSegment);

    // Shoulder segment details - side panels
    const panelGeometry = new THREE.BoxGeometry(2.8, 0.3, 0.05);
    const panelMaterial = new THREE.MeshStandardMaterial({
      color: 0xe67e22,
      metalness: 0.5,
      roughness: 0.4,
    });

    const panel1 = new THREE.Mesh(panelGeometry, panelMaterial);
    panel1.position.set(1.5, 0.2, 0);
    shoulderPivot.add(panel1);

    const panel2 = new THREE.Mesh(panelGeometry, panelMaterial);
    panel2.position.set(1.5, -0.2, 0);
    shoulderPivot.add(panel2);

    // Cables along shoulder
    for (let i = 0; i < 3; i++) {
      const cableGeometry = new THREE.CylinderGeometry(0.02, 0.02, 2.5, 8);
      const cableMaterial = new THREE.MeshStandardMaterial({
        color: i === 0 ? 0x000000 : i === 1 ? 0xff0000 : 0x0000ff,
        metalness: 0.1,
        roughness: 0.8,
      });
      const cable = new THREE.Mesh(cableGeometry, cableMaterial);
      cable.rotation.z = Math.PI / 2;
      cable.position.set(1.5, -0.1 + i * 0.1, 0.25 + i * 0.05);
      shoulderPivot.add(cable);
    }

    // Elbow pivot point
    const elbowPivot = new THREE.Group();
    elbowPivot.position.x = 3.0;
    shoulderPivot.add(elbowPivot);

    // Enhanced elbow joint
    const elbowJointGeometry = new THREE.SphereGeometry(0.28, 20, 20);
    const elbowJointMaterial = new THREE.MeshStandardMaterial({
      color: 0x34495e,
      metalness: 0.9,
      roughness: 0.1,
    });
    const elbowJoint = new THREE.Mesh(elbowJointGeometry, elbowJointMaterial);
    elbowJoint.castShadow = true;
    elbowPivot.add(elbowJoint);

    // Elbow actuator
    const actuatorGeometry = new THREE.BoxGeometry(0.4, 0.2, 0.15);
    const actuatorMaterial = new THREE.MeshStandardMaterial({
      color: 0x7f8c8d,
      metalness: 0.8,
      roughness: 0.2,
    });
    const actuator = new THREE.Mesh(actuatorGeometry, actuatorMaterial);
    actuator.position.y = 0.25;
    elbowJoint.add(actuator);

    // Enhanced elbow segment
    const elbowMainGeometry = new THREE.CylinderGeometry(0.14, 0.18, 2.2, 16);
    const elbowMaterial = new THREE.MeshStandardMaterial({
      color: 0x3498db,
      metalness: 0.7,
      roughness: 0.3,
    });
    const elbowSegment = new THREE.Mesh(elbowMainGeometry, elbowMaterial);
    elbowSegment.rotation.z = Math.PI / 2;
    elbowSegment.position.x = 1.1;
    elbowSegment.castShadow = true;
    elbowPivot.add(elbowSegment);

    // Elbow housing details
    const housingGeometry = new THREE.BoxGeometry(2.0, 0.25, 0.25);
    const housingMaterial = new THREE.MeshStandardMaterial({
      color: 0x2980b9,
      metalness: 0.6,
      roughness: 0.4,
    });
    const housing = new THREE.Mesh(housingGeometry, housingMaterial);
    housing.position.x = 1.1;
    elbowPivot.add(housing);

    // Hand pivot point
    const handPivot = new THREE.Group();
    handPivot.position.x = 2.2;
    elbowPivot.add(handPivot);

    // Enhanced wrist joint
    const wristJointGeometry = new THREE.SphereGeometry(0.16, 16, 16);
    const wristJointMaterial = new THREE.MeshStandardMaterial({
      color: 0x34495e,
      metalness: 0.9,
      roughness: 0.1,
    });
    const wristJoint = new THREE.Mesh(wristJointGeometry, wristJointMaterial);
    wristJoint.castShadow = true;
    handPivot.add(wristJoint);

    // Enhanced hand/gripper assembly
    const handMainGeometry = new THREE.CylinderGeometry(0.1, 0.14, 1.0, 12);
    const handMaterial = new THREE.MeshStandardMaterial({
      color: 0x27ae60,
      metalness: 0.8,
      roughness: 0.2,
    });
    const handSegment = new THREE.Mesh(handMainGeometry, handMaterial);
    handSegment.rotation.z = Math.PI / 2;
    handSegment.position.x = 0.5;
    handSegment.castShadow = true;
    handPivot.add(handSegment);

    // Gripper base
    const gripperBaseGeometry = new THREE.BoxGeometry(0.3, 0.3, 0.2);
    const gripperBaseMaterial = new THREE.MeshStandardMaterial({
      color: 0x2ecc71,
      metalness: 0.7,
      roughness: 0.3,
    });
    const gripperBase = new THREE.Mesh(
      gripperBaseGeometry,
      gripperBaseMaterial
    );
    gripperBase.position.x = 0.85;
    handPivot.add(gripperBase);

    // Enhanced gripper fingers
    const fingerGeometry = new THREE.BoxGeometry(0.06, 0.4, 0.12);
    const fingerMaterial = new THREE.MeshStandardMaterial({
      color: 0x4ade80,
      metalness: 0.6,
      roughness: 0.4,
    });

    const finger1 = new THREE.Mesh(fingerGeometry, fingerMaterial);
    finger1.position.set(1.0, 0.15, 0);
    finger1.castShadow = true;
    handPivot.add(finger1);

    const finger2 = new THREE.Mesh(fingerGeometry, fingerMaterial);
    finger2.position.set(1.0, -0.15, 0);
    finger2.castShadow = true;
    handPivot.add(finger2);

    // Finger tips
    const fingerTipGeometry = new THREE.BoxGeometry(0.08, 0.15, 0.08);
    const fingerTipMaterial = new THREE.MeshStandardMaterial({
      color: 0x95a5a6,
      metalness: 0.9,
      roughness: 0.1,
    });

    const tip1 = new THREE.Mesh(fingerTipGeometry, fingerTipMaterial);
    tip1.position.set(1.06, 0.27, 0);
    handPivot.add(tip1);

    const tip2 = new THREE.Mesh(fingerTipGeometry, fingerTipMaterial);
    tip2.position.set(1.06, -0.27, 0);
    handPivot.add(tip2);

    // Enhanced LED indicator with glow effect
    const ledGeometry = new THREE.SphereGeometry(0.04, 12, 12);
    const ledMaterial = new THREE.MeshStandardMaterial({
      color: 0xff0000,
      emissive: 0xff0000,
      emissiveIntensity: 0.5,
      transparent: true,
      opacity: 0.9,
    });
    const led = new THREE.Mesh(ledGeometry, ledMaterial);
    led.position.set(0.9, 0, 0.18);
    handPivot.add(led);

    // LED glow ring
    const glowGeometry = new THREE.RingGeometry(0.05, 0.08, 12);
    const glowMaterial = new THREE.MeshBasicMaterial({
      color: 0xff0000,
      transparent: true,
      opacity: 0.3,
      side: THREE.DoubleSide,
    });
    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    glow.position.set(0.9, 0, 0.19);
    handPivot.add(glow);

    // Store references for animation
    robotPartsRef.current = {
      shoulderPivot,
      elbowPivot,
      handPivot,
      led,
      glow,
    };

    // Enhanced mouse controls
    let mouseX = 0;
    let mouseY = 0;
    let isMouseDown = false;
    const cameraDistance = 9;
    let cameraAngleX = 0.4;
    let cameraAngleY = 0.6;

    const handleMouseDown = (event) => {
      isMouseDown = true;
      mouseX = event.clientX;
      mouseY = event.clientY;
    };

    const handleMouseUp = () => {
      isMouseDown = false;
    };

    const handleMouseMove = (event) => {
      if (isMouseDown) {
        const deltaX = event.clientX - mouseX;
        const deltaY = event.clientY - mouseY;

        cameraAngleY += deltaX * 0.008;
        cameraAngleX += deltaY * 0.008;

        cameraAngleX = Math.max(
          -Math.PI / 2.5,
          Math.min(Math.PI / 2.5, cameraAngleX)
        );

        mouseX = event.clientX;
        mouseY = event.clientY;
      }
    };

    const handleWheel = (event) => {
      const scale = event.deltaY > 0 ? 1.05 : 0.95;
      const newDistance = camera.position.length() * scale;
      if (newDistance > 3 && newDistance < 20) {
        camera.position.multiplyScalar(scale);
      }
    };

    renderer.domElement.addEventListener("mousedown", handleMouseDown);
    renderer.domElement.addEventListener("mouseup", handleMouseUp);
    renderer.domElement.addEventListener("mousemove", handleMouseMove);
    renderer.domElement.addEventListener("wheel", handleWheel);

    // Enhanced animation loop
    const animate = () => {
      animationFrameRef.current = requestAnimationFrame(animate);

      const x =
        Math.cos(cameraAngleY) * Math.cos(cameraAngleX) * cameraDistance;
      const y = Math.sin(cameraAngleX) * cameraDistance + 2.5;
      const z =
        Math.sin(cameraAngleY) * Math.cos(cameraAngleX) * cameraDistance;

      camera.position.set(x, y, z);
      camera.lookAt(2, 1.5, 0);

      // Enhanced LED animation with color cycling
      if (robotPartsRef.current.led && robotPartsRef.current.glow) {
        const time = Date.now() * 0.002;
        const intensity = 0.3 + 0.7 * Math.sin(time);
        const hue = (time * 0.1) % 1;

        const color = new THREE.Color().setHSL(hue, 0.8, 0.5);
        robotPartsRef.current.led.material.emissive = color;
        robotPartsRef.current.led.material.emissiveIntensity = intensity;
        robotPartsRef.current.glow.material.color = color;
        robotPartsRef.current.glow.material.opacity = intensity * 0.4;
      }

      renderer.render(scene, camera);
    };
    animate();

    if (mountRef.current) {
      mountRef.current.appendChild(renderer.domElement);
    }

    return () => {
      isInitializedRef.current = false;

      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }

      if (renderer && renderer.domElement) {
        renderer.domElement.removeEventListener("mousedown", handleMouseDown);
        renderer.domElement.removeEventListener("mouseup", handleMouseUp);
        renderer.domElement.removeEventListener("mousemove", handleMouseMove);
        renderer.domElement.removeEventListener("wheel", handleWheel);
      }

      if (scene) {
        scene.clear();
      }

      if (mountRef.current && renderer && renderer.domElement) {
        try {
          mountRef.current.removeChild(renderer.domElement);
        } catch (e) {}
      }

      if (renderer) {
        renderer.dispose();
      }

      robotPartsRef.current = {};
    };
  }, []);

  // Update robot pose
  useEffect(() => {
    if (robotPartsRef.current.shoulderPivot) {
      const shoulderRad = -(hombro * Math.PI) / 180;
      const elbowRad = -(codo * Math.PI) / 180;
      const handRad = -(mano * Math.PI) / 180;

      robotPartsRef.current.shoulderPivot.rotation.z = shoulderRad;
      robotPartsRef.current.elbowPivot.rotation.z = elbowRad;
      robotPartsRef.current.handPivot.rotation.z = handRad;
    }
  }, [mano, codo, hombro]);

  return (
    <div className="flex flex-col items-center mt-6">
      <div
        ref={mountRef}
        className="border-2 border-gray-700 rounded-xl shadow-2xl bg-black overflow-hidden"
        style={{ width: "400px", height: "300px" }}
      />
    </div>
  );
};

export default RobotArm3D;

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import './LiquidEther.css';

export default function LiquidEther({
  colors = ['#1108b8'],
  style = {},
  className = ''
}) {z
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const rendererRef = useRef(null);
  const animationRef = useRef(null);

  useEffect(() => {
    if (!mountRef.current) return;

    // Scene setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });

    renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    renderer.setClearColor(0x000000, 0);
    mountRef.current.appendChild(renderer.domElement);

    // Create animated gradient background
    const geometry = new THREE.PlaneGeometry(20, 20, 32, 32);

    // Vertex shader for wave animation
    const vertexShader = `
      uniform float time;
      varying vec2 vUv;
      varying vec3 vPosition;
      
      void main() {
        vUv = uv;
        vPosition = position;
        
        vec3 pos = position;
        float wave1 = sin(pos.x * 0.5 + time * 0.8) * 0.3;
        float wave2 = sin(pos.y * 0.3 + time * 0.5) * 0.2;
        pos.z += wave1 + wave2;
        
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `;

    // Fragment shader for gradient colors
    const fragmentShader = `
      uniform float time;
      uniform vec3 color1;
      uniform vec3 color2;
      uniform vec3 color3;
      varying vec2 vUv;
      varying vec3 vPosition;
      
      void main() {
        vec2 uv = vUv;
        
        // Create flowing gradient
        float mixer1 = sin(uv.x * 3.0 + time * 0.5) * 0.5 + 0.5;
        float mixer2 = sin(uv.y * 2.0 + time * 0.3) * 0.5 + 0.5;
        float mixer3 = sin((uv.x + uv.y) * 1.5 + time * 0.7) * 0.5 + 0.5;
        
        vec3 color = mix(color1, color2, mixer1);
        color = mix(color, color3, mixer2 * mixer3);
        
        // Add some transparency variation
        float alpha = 0.7 + 0.3 * sin(time * 0.5 + uv.x * 2.0);
        
        gl_FragColor = vec4(color, alpha);
      }
    `;

    // Convert hex colors to RGB
    const hexToRgb = (hex) => {
      const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
      return result ? {
        r: parseInt(result[1], 16) / 255,
        g: parseInt(result[2], 16) / 255,
        b: parseInt(result[3], 16) / 255
      } : { r: 1, g: 1, b: 1 };
    };

    const color1 = hexToRgb(colors[0]);
    const color2 = hexToRgb(colors[1]);
    const color3 = hexToRgb(colors[2]);

    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        time: { value: 0 },
        color1: { value: new THREE.Vector3(color1.r, color1.g, color1.b) },
        color2: { value: new THREE.Vector3(color2.r, color2.g, color2.b) },
        color3: { value: new THREE.Vector3(color3.r, color3.g, color3.b) }
      },
      transparent: true,
      side: THREE.DoubleSide
    });

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    camera.position.z = 5;

    sceneRef.current = scene;
    rendererRef.current = renderer;

    // Animation loop
    const animate = () => {
      animationRef.current = requestAnimationFrame(animate);

      material.uniforms.time.value += 0.01;
      mesh.rotation.z += 0.001;

      renderer.render(scene, camera);
    };

    animate();

    // Handle resize
    const handleResize = () => {
      if (!mountRef.current) return;
      const width = mountRef.current.clientWidth;
      const height = mountRef.current.clientHeight;

      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
      geometry.dispose();
      material.dispose();
    };
  }, [colors]);

  return (
    <div
      ref={mountRef}
      className={`liquid-ether-container ${className || ''}`}
      style={{ width: '100%', height: '100%', ...style }}
    />
  );
}
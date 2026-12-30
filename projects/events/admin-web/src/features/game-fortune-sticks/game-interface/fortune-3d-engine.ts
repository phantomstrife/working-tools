import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

import { AUTO_SHAKE_DURATION_MS, FLY_OUT_DURATION_MS, MAX_VISUAL_STICKS, SHAKE_CYCLE_MS } from './constants';

import type * as Types from './type';

export interface Engine3DSyncParams {
   phase: Types.Draw_Phase;
   shakeMode: Types.Shake_Mode;
   visualStickCount: number;
   risingStickCount: number;
   mouthWidthPercent: number;
   visual: Types.Visual_Config;
}

interface StickInstanceData {
   mesh: THREE.Mesh;
   basePos: THREE.Vector3;
   baseRotX: number;
   baseRotY: number;
   baseRotZ: number;
   // Per-stick independent physical properties & live dynamic state
   dynOffsetY: number;
   velY: number;
   dynRotX: number;
   angVelX: number;
   dynRotZ: number;
   angVelZ: number;
   dynRotY: number;
   footJitterX: number;
   footJitterZ: number;
   inertiaMass: number;
   bounceGain: number;
   freqX: number;
   freqZ: number;
   freqTwist: number;
   phaseSeed: number;
   phaseSeed2: number;
   isRisingWinner: boolean;
   flyStartPos: THREE.Vector3;
   flyStartRot: THREE.Euler;
   flyVelocity: THREE.Vector3;
   flySpin: THREE.Vector3;
}

const hashUnit = (seed: number): number => {
   let x = Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b);
   x ^= x >>> 13;
   x = Math.imul(x, 0xc2b2ae35);
   x ^= x >>> 16;
   return (x >>> 0) / 4294967296;
};

const loadHtmlImage = (url: string): Promise<HTMLImageElement> =>
   new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = (err) => reject(err);
      img.src = url;
   });

/**
 * Creates a crisp procedural CanvasTexture for the default bamboo/crimson-gold fortune stick face,
 * or composites a custom client image onto the stick face.
 */
const buildStickFaceTexture = async (
   stickImageUrl: string | null,
   stickImageFit: Types.Stick_Image_Fit,
): Promise<THREE.CanvasTexture> => {
   const canvas = document.createElement('canvas');
   canvas.width = 128;
   canvas.height = 1024;
   const ctx = canvas.getContext('2d');

   if (ctx) {
      if (stickImageUrl && stickImageFit === 'cover') {
         try {
            const img = await loadHtmlImage(stickImageUrl);
            const imgRatio = img.width / Math.max(1, img.height);
            const targetRatio = canvas.width / canvas.height;
            let sx = 0;
            let sy = 0;
            let sw = img.width;
            let sh = img.height;

            if (imgRatio > targetRatio) {
               sw = img.height * targetRatio;
               sx = (img.width - sw) / 2;
            } else {
               sh = img.width / targetRatio;
               sy = (img.height - sh) / 2;
            }

            ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
         } catch {
            drawTraditionalStickArtwork(ctx, canvas.width, canvas.height, null);
         }
      } else {
         let emblemImg: HTMLImageElement | null = null;
         if (stickImageUrl && stickImageFit === 'emblem') {
            try {
               emblemImg = await loadHtmlImage(stickImageUrl);
            } catch {
               emblemImg = null;
            }
         }
         drawTraditionalStickArtwork(ctx, canvas.width, canvas.height, emblemImg);
      }
   }

   const texture = new THREE.CanvasTexture(canvas);
   texture.colorSpace = THREE.SRGBColorSpace;
   texture.anisotropy = 4;
   texture.needsUpdate = true;
   return texture;
};

function drawTraditionalStickArtwork(
   ctx: CanvasRenderingContext2D,
   w: number,
   h: number,
   emblemImg: HTMLImageElement | null,
): void {
   // Warm natural bamboo shaft gradient
   const woodGrad = ctx.createLinearGradient(0, 0, w, 0);
   woodGrad.addColorStop(0, '#c89652');
   woodGrad.addColorStop(0.28, '#edd29f');
   woodGrad.addColorStop(0.55, '#f6e2b8');
   woodGrad.addColorStop(0.82, '#dfb16b');
   woodGrad.addColorStop(1, '#b8823e');
   ctx.fillStyle = woodGrad;
   ctx.fillRect(0, 0, w, h);

   // Subtle vertical bamboo fibers
   ctx.strokeStyle = 'rgba(130, 78, 22, 0.14)';
   ctx.lineWidth = 2;
   for (let x = 8; x < w; x += 11) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
   }

   // Crimson-gold lacquer crown tip (top 28%)
   const crownH = Math.floor(h * 0.28);
   const redGrad = ctx.createLinearGradient(0, 0, w, crownH);
   redGrad.addColorStop(0, '#7f1019');
   redGrad.addColorStop(0.5, '#c81e2d');
   redGrad.addColorStop(1, '#82111a');
   ctx.fillStyle = redGrad;
   ctx.fillRect(0, 0, w, crownH);

   // Imperial gold tip cap & collar ring
   const goldGrad = ctx.createLinearGradient(0, 0, w, 0);
   goldGrad.addColorStop(0, '#9a6b16');
   goldGrad.addColorStop(0.5, '#fde047');
   goldGrad.addColorStop(1, '#a16e14');
   ctx.fillStyle = goldGrad;
   ctx.fillRect(0, 0, w, 34);
   ctx.fillRect(0, crownH - 18, w, 18);

   // Optional custom emblem or traditional diamond motif on crown
   if (emblemImg) {
      const size = Math.floor(w * 0.76);
      const cx = w / 2;
      const cy = Math.floor(crownH * 0.54);
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, size / 2, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.fillStyle = '#fffdf5';
      ctx.fillRect(cx - size / 2, cy - size / 2, size, size);
      ctx.drawImage(emblemImg, cx - size / 2, cy - size / 2, size, size);
      ctx.restore();

      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(cx, cy, size / 2, 0, Math.PI * 2);
      ctx.stroke();
   } else {
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 4;
      const midX = w / 2;
      const midY = crownH * 0.54;
      ctx.beginPath();
      ctx.moveTo(midX, midY - 42);
      ctx.lineTo(midX + 26, midY);
      ctx.lineTo(midX, midY + 42);
      ctx.lineTo(midX - 26, midY);
      ctx.closePath();
      ctx.stroke();
   }

   // Decorative crimson vertical calligraphy stroke marks along bamboo shaft
   ctx.fillStyle = '#991b1b';
   for (let i = 0; i < 4; i += 1) {
      const y = crownH + 56 + i * 72;
      ctx.beginPath();
      ctx.roundRect(w / 2 - 12, y, 24, 42, 6);
      ctx.fill();
   }
}

/**
 * Builds a curved front plaque CanvasTexture displaying client emblem logo + custom box inscription.
 */
const buildPlaqueTexture = async (
   titleText: string,
   emblemUrl: string | null,
): Promise<THREE.CanvasTexture> => {
   const canvas = document.createElement('canvas');
   canvas.width = 512;
   canvas.height = 512;
   const ctx = canvas.getContext('2d');

   if (ctx) {
      // Rich dark crimson-ebony plaque backdrop
      const bgGrad = ctx.createLinearGradient(0, 0, 0, 512);
      bgGrad.addColorStop(0, '#2c0509');
      bgGrad.addColorStop(0.5, '#4a0910');
      bgGrad.addColorStop(1, '#220306');
      ctx.fillStyle = bgGrad;
      ctx.beginPath();
      ctx.roundRect(16, 16, 480, 480, 44);
      ctx.fill();

      // Double golden ornate border
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.roundRect(24, 24, 464, 464, 38);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(253, 224, 71, 0.55)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(44, 44, 424, 424, 26);
      ctx.stroke();

      let loadedEmblem: HTMLImageElement | null = null;
      if (emblemUrl) {
         try {
            loadedEmblem = await loadHtmlImage(emblemUrl);
         } catch {
            loadedEmblem = null;
         }
      }

      const cleanTitle = titleText.trim();

      if (loadedEmblem && cleanTitle) {
         const imgSize = 185;
         ctx.drawImage(loadedEmblem, (512 - imgSize) / 2, 78, imgSize, imgSize);
         drawPlaqueTitleText(ctx, cleanTitle, 365);
      } else if (loadedEmblem) {
         const imgSize = 280;
         ctx.drawImage(loadedEmblem, (512 - imgSize) / 2, (512 - imgSize) / 2, imgSize, imgSize);
      } else if (cleanTitle) {
         // Auspicious top & bottom cloud diamond accents
         ctx.fillStyle = '#fde047';
         ctx.beginPath();
         ctx.arc(256, 110, 14, 0, Math.PI * 2);
         ctx.arc(256, 402, 14, 0, Math.PI * 2);
         ctx.fill();
         drawPlaqueTitleText(ctx, cleanTitle, 266);
      }
   }

   const texture = new THREE.CanvasTexture(canvas);
   texture.colorSpace = THREE.SRGBColorSpace;
   texture.anisotropy = 4;
   texture.needsUpdate = true;
   return texture;
};

function drawPlaqueTitleText(ctx: CanvasRenderingContext2D, text: string, centerY: number): void {
   const upper = text.toUpperCase();
   const fontSize = upper.length <= 5 ? 84 : upper.length <= 8 ? 64 : 46;
   ctx.font = `900 ${fontSize}px Inter, system-ui, sans-serif`;
   ctx.textAlign = 'center';
   ctx.textBaseline = 'middle';

   ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
   ctx.shadowBlur = 12;
   ctx.shadowOffsetY = 4;

   const textGrad = ctx.createLinearGradient(0, centerY - 45, 0, centerY + 45);
   textGrad.addColorStop(0, '#fff9db');
   textGrad.addColorStop(0.5, '#fde047');
   textGrad.addColorStop(1, '#d97706');
   ctx.fillStyle = textGrad;
   ctx.fillText(upper, 256, centerY, 400);
}

/**
 * Creates a soft radial contact shadow texture on the ground plane beneath the 3D fortune jar.
 */
const buildContactShadowTexture = (): THREE.CanvasTexture => {
   const canvas = document.createElement('canvas');
   canvas.width = 256;
   canvas.height = 256;
   const ctx = canvas.getContext('2d');

   if (ctx) {
      const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
      grad.addColorStop(0, 'rgba(0, 0, 0, 0.78)');
      grad.addColorStop(0.48, 'rgba(0, 0, 0, 0.42)');
      grad.addColorStop(0.8, 'rgba(0, 0, 0, 0.1)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);
   }

   const tex = new THREE.CanvasTexture(canvas);
   tex.needsUpdate = true;
   return tex;
};

export class Fortune3DEngine {
   private canvas: HTMLCanvasElement;
   private renderer: THREE.WebGLRenderer;
   private scene: THREE.Scene;
   private camera: THREE.PerspectiveCamera;
   private controls: OrbitControls;
   private envTexture: THREE.Texture | null = null;

   /** Root pivot anchored near the hand-grip base of the jar (y = -0.82) */
   private boxPivotGroup: THREE.Group;
   /** Holds the active 3D container body meshes */
   private containerGroup: THREE.Group;
   /** Holds the front curved plaque mesh */
   private plaqueGroup: THREE.Group;
   /** Holds all 3D fortune stick meshes sitting inside the cavity */
   private sticksGroup: THREE.Group;
   /** Soft ground contact shadow plane */
   private shadowMesh: THREE.Mesh;

   private stickInstances: StickInstanceData[] = [];
   private sharedStickSideMat: THREE.MeshStandardMaterial;
   private sharedStickFaceMat: THREE.MeshStandardMaterial;
   private sharedStickWinnerMat: THREE.MeshStandardMaterial;
   private sharedStickGeom: THREE.BoxGeometry;

   private gltfLoader = new GLTFLoader();
   private textureLoader = new THREE.TextureLoader();

   private animFrameId = 0;
   private resizeObserver: ResizeObserver | null = null;
   private isDisposed = false;

   // Synced state & caches to avoid unnecessary 3D mesh rebuilds
   private currentPhase: Types.Draw_Phase = 'IDLE';
   private currentShakeMode: Types.Shake_Mode = 'auto';
   private phaseStartedAtMs = 0;
   private lastTickMs = 0;
   private currentPitchRad = 0;
   private prevPitchVel = 0;
   private currentPosZ = 0;
   private currentPosY = 0;
   private currentMouthScale = 1;

   private appliedShapeKey = '';
   private appliedPlaqueKey = '';
   private appliedStickTexKey = '';
   private appliedStickLayoutKey = '';

   private mouthInnerRadius = 0.86;
   private mouthRimY = 1.32;
   private cavityFloorY = -0.95;

   public constructor(canvas: HTMLCanvasElement) {
      this.canvas = canvas;

      this.renderer = new THREE.WebGLRenderer({
         canvas,
         alpha: true,
         antialias: true,
         powerPreference: 'high-performance',
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.24;
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFShadowMap;

      this.scene = new THREE.Scene();

      // Built-in studio environment reflections so metallic gold & lacquer gleam authentically in 3D
      const pmrem = new THREE.PMREMGenerator(this.renderer);
      const roomEnv = new RoomEnvironment();
      this.envTexture = pmrem.fromScene(roomEnv, 0.04).texture;
      this.scene.environment = this.envTexture;
      roomEnv.dispose();
      pmrem.dispose();

      this.camera = new THREE.PerspectiveCamera(32, 1, 0.1, 80);
      this.controls = new OrbitControls(this.camera, this.canvas);
      this.controls.enableDamping = true;
      this.controls.dampingFactor = 0.08;
      this.controls.enableZoom = true;
      this.controls.zoomSpeed = 0.95;
      this.controls.minDistance = 4.5;
      this.controls.maxDistance = 26;
      this.controls.enableRotate = true;
      this.controls.rotateSpeed = 0.8;
      this.controls.minPolarAngle = 0.1;
      this.controls.maxPolarAngle = Math.PI * 0.72;
      this.controls.enablePan = true;
      this.controls.panSpeed = 0.65;
      this.resetCamera();

      // Warm 3-point theatrical lighting
      const ambient = new THREE.AmbientLight(0xfff1dc, 0.55);
      this.scene.add(ambient);

      const keyLight = new THREE.DirectionalLight(0xfff4d8, 2.1);
      keyLight.position.set(3.8, 6.5, 5.4);
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.bias = -0.0005;
      this.scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0xfbbf24, 1.45);
      rimLight.position.set(-3.5, 5.2, -4.5);
      this.scene.add(rimLight);

      const warmFill = new THREE.PointLight(0xff8a65, 1.1, 14);
      warmFill.position.set(-3.2, 1.2, 4.2);
      this.scene.add(warmFill);

      // Soft ground contact shadow disc at y = -1.42
      const shadowTex = buildContactShadowTexture();
      const shadowGeom = new THREE.PlaneGeometry(3.4, 3.4);
      const shadowMat = new THREE.MeshBasicMaterial({
         map: shadowTex,
         transparent: true,
         depthWrite: false,
      });
      this.shadowMesh = new THREE.Mesh(shadowGeom, shadowMat);
      this.shadowMesh.rotation.x = -Math.PI / 2;
      this.shadowMesh.position.set(0, -1.44, 0);
      this.scene.add(this.shadowMesh);

      // Pivot group anchored at lower hand-grip height y = -0.85
      this.boxPivotGroup = new THREE.Group();
      this.boxPivotGroup.position.set(0, -0.85, 0);
      this.scene.add(this.boxPivotGroup);

      // Inner offset group shifts box geometry back up by +0.85 so jar center remains at world y = 0
      const innerCenterOffset = new THREE.Group();
      innerCenterOffset.position.set(0, 0.85, 0);
      this.boxPivotGroup.add(innerCenterOffset);

      this.containerGroup = new THREE.Group();
      this.plaqueGroup = new THREE.Group();
      this.sticksGroup = new THREE.Group();

      innerCenterOffset.add(this.containerGroup);
      innerCenterOffset.add(this.plaqueGroup);
      innerCenterOffset.add(this.sticksGroup);

      // Shared 3D stick geometry pivoted at its BOTTOM FOOT (y = 0..2.48) so tilting swings the top naturally!
      this.sharedStickGeom = new THREE.BoxGeometry(0.135, 2.48, 0.036);
      this.sharedStickGeom.translate(0, 1.24, 0);
      this.sharedStickSideMat = new THREE.MeshStandardMaterial({
         color: 0xc8934b,
         roughness: 0.55,
         metalness: 0.05,
      });
      this.sharedStickFaceMat = new THREE.MeshStandardMaterial({
         color: 0xffffff,
         roughness: 0.36,
         metalness: 0.08,
      });
      this.sharedStickWinnerMat = new THREE.MeshStandardMaterial({
         color: 0xffffff,
         roughness: 0.28,
         metalness: 0.16,
         emissive: new THREE.Color(0xf59e0b),
         emissiveIntensity: 0.28,
      });

      void this.updateStickTexture(null, 'cover');

      this.handleResize();
      this.resizeObserver = new ResizeObserver(() => this.handleResize());
      if (canvas.parentElement) {
         this.resizeObserver.observe(canvas.parentElement);
      }

      this.phaseStartedAtMs = performance.now();
      this.lastTickMs = this.phaseStartedAtMs;
      this.tick(this.phaseStartedAtMs);
   }

   public resetCamera(): void {
      const parent = this.canvas.parentElement;
      const width = parent ? parent.clientWidth : window.innerWidth;
      const height = parent ? parent.clientHeight : window.innerHeight;
      const portraitFactor = width > 0 && height > width ? Math.min(1.35, (height / width) * 0.75) : 1;

      // Wider, comfortable default distance so the 3D jar has generous breathing room on screen
      this.camera.position.set(0, 3.35 * portraitFactor, 11.6 * portraitFactor);
      this.controls.target.set(0, 0.22, 0);
      this.controls.update();
   }

   public handleResize(): void {
      if (this.isDisposed) {
         return;
      }

      const parent = this.canvas.parentElement;
      const width = parent ? parent.clientWidth : window.innerWidth;
      const height = parent ? parent.clientHeight : window.innerHeight;

      if (width <= 0 || height <= 0) {
         return;
      }

      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix();

      this.renderer.setSize(width, height, false);
   }

   public sync(params: Engine3DSyncParams): void {
      if (this.isDisposed) {
         return;
      }

      if (params.phase !== this.currentPhase) {
         this.currentPhase = params.phase;
         this.phaseStartedAtMs = performance.now();

         if (params.phase === 'FLYING_OUT') {
            this.prepareFlyingTrajectories();
         }
      }

      this.currentShakeMode = params.shakeMode;

      // 1. Rebuild 3D container shape if shape or custom asset URLs changed
      const shapeKey = [
         params.visual.boxShape,
         params.visual.boxModel3dUrl ?? '',
         params.visual.boxFrontImageUrl ?? '',
      ].join('|');

      if (shapeKey !== this.appliedShapeKey) {
         this.appliedShapeKey = shapeKey;
         this.rebuildContainerShape(params.visual);
      }

      // 2. Rebuild curved front plaque if title/emblem/shape changed
      const plaqueKey = [
         params.visual.boxShape,
         params.visual.boxTitleText,
         params.visual.boxEmblemImageUrl ?? '',
         params.visual.boxModel3dUrl ?? '',
         params.visual.boxFrontImageUrl ?? '',
      ].join('|');

      if (plaqueKey !== this.appliedPlaqueKey) {
         this.appliedPlaqueKey = plaqueKey;
         void this.rebuildPlaque(params.visual);
      }

      // 3. Update stick texture if stickImageUrl or stickImageFit changed
      const stickTexKey = `${params.visual.stickImageUrl ?? ''}|${params.visual.stickImageFit}`;
      if (stickTexKey !== this.appliedStickTexKey) {
         this.appliedStickTexKey = stickTexKey;
         void this.updateStickTexture(params.visual.stickImageUrl, params.visual.stickImageFit);
      }

      // 4. Rebuild 3D sticks bundle if stick count, rising count, phase-rising flag, or mouth width changed
      const isRisingActive = params.phase === 'SHAKING' || params.phase === 'FLYING_OUT';
      const effectiveRising = isRisingActive ? params.risingStickCount : 0;
      const stickLayoutKey = [
         params.visualStickCount,
         effectiveRising,
         params.mouthWidthPercent,
         params.visual.boxShape,
      ].join('|');

      if (stickLayoutKey !== this.appliedStickLayoutKey && params.phase !== 'FLYING_OUT') {
         this.appliedStickLayoutKey = stickLayoutKey;
         this.rebuildSticksBundle(params.visualStickCount, effectiveRising, params.mouthWidthPercent);
      } else if (params.phase === 'IDLE' && this.appliedStickLayoutKey !== stickLayoutKey) {
         this.appliedStickLayoutKey = stickLayoutKey;
         this.rebuildSticksBundle(params.visualStickCount, 0, params.mouthWidthPercent);
      }
   }

   private clearGroup(group: THREE.Group): void {
      while (group.children.length > 0) {
         const child = group.children[0];
         group.remove(child);
         child.traverse((obj) => {
            if (obj instanceof THREE.Mesh) {
               if (obj.geometry && obj.geometry !== this.sharedStickGeom) {
                  obj.geometry.dispose();
               }
               const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
               mats.forEach((mat) => {
                  if (
                     mat &&
                     mat !== this.sharedStickSideMat &&
                     mat !== this.sharedStickFaceMat &&
                     mat !== this.sharedStickWinnerMat
                  ) {
                     if ('map' in mat && mat.map instanceof THREE.Texture) {
                        mat.map.dispose();
                     }
                     mat.dispose();
                  }
               });
            }
         });
      }
   }

   private rebuildContainerShape(visual: Types.Visual_Config): void {
      this.clearGroup(this.containerGroup);

      const goldMat = new THREE.MeshStandardMaterial({
         color: 0xf7c948,
         metalness: 0.88,
         roughness: 0.22,
      });

      const darkCavityMat = new THREE.MeshStandardMaterial({
         color: 0x160507,
         roughness: 0.94,
         metalness: 0.02,
         side: THREE.DoubleSide,
      });

      if (visual.boxShape === 'hexagonal_pavilion') {
         this.mouthInnerRadius = 0.88;
         this.mouthRimY = 1.32;
         this.cavityFloorY = -0.95;

         const rosewoodMat = new THREE.MeshPhysicalMaterial({
            color: 0x5c2312,
            roughness: 0.28,
            metalness: 0.1,
            clearcoat: 0.85,
            clearcoatRoughness: 0.16,
            flatShading: true,
            side: THREE.DoubleSide,
         });

         const bronzeMat = new THREE.MeshStandardMaterial({
            color: 0xd99b38,
            metalness: 0.84,
            roughness: 0.26,
            flatShading: true,
         });

         // Hollow 6-sided pavilion tube via 6-segment LatheGeometry
         const points = [
            new THREE.Vector2(0, -1.36),
            new THREE.Vector2(1.16, -1.36),
            new THREE.Vector2(1.08, -1.16),
            new THREE.Vector2(1.14, 1.28),
            new THREE.Vector2(0.95, 1.28),
            new THREE.Vector2(0.92, -1.05),
            new THREE.Vector2(0, -1.05),
         ];
         const bodyGeom = new THREE.LatheGeometry(points, 6);
         bodyGeom.rotateY(Math.PI / 6);
         const bodyMesh = new THREE.Mesh(bodyGeom, rosewoodMat);
         bodyMesh.castShadow = true;
         bodyMesh.receiveShadow = true;
         this.containerGroup.add(bodyMesh);

         // Dark inner hexagonal liner
         const innerGeom = new THREE.CylinderGeometry(0.93, 0.9, 2.3, 6, 1, true);
         innerGeom.rotateY(Math.PI / 6);
         const innerMesh = new THREE.Mesh(innerGeom, darkCavityMat);
         innerMesh.position.y = 0.12;
         this.containerGroup.add(innerMesh);

         // Top & bottom hexagonal bronze moldings
         const topRim = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.18, 0.14, 6), bronzeMat);
         topRim.rotation.y = Math.PI / 6;
         topRim.position.y = 1.3;
         // Punch dark center through top rim by using ring lathe instead of solid cap!
         topRim.geometry.dispose();

         const rimPoints = [
            new THREE.Vector2(0.94, 1.24),
            new THREE.Vector2(1.22, 1.24),
            new THREE.Vector2(1.24, 1.36),
            new THREE.Vector2(0.94, 1.36),
            new THREE.Vector2(0.94, 1.24),
         ];
         const hexRimGeom = new THREE.LatheGeometry(rimPoints, 6);
         hexRimGeom.rotateY(Math.PI / 6);
         this.containerGroup.add(new THREE.Mesh(hexRimGeom, bronzeMat));

         const baseGeom = new THREE.CylinderGeometry(1.22, 1.3, 0.22, 6);
         baseGeom.rotateY(Math.PI / 6);
         const baseMesh = new THREE.Mesh(baseGeom, bronzeMat);
         baseMesh.position.y = -1.32;
         this.containerGroup.add(baseMesh);
         return;
      }

      if (visual.boxShape === 'imperial_urn') {
         this.mouthInnerRadius = 0.76;
         this.mouthRimY = 1.26;
         this.cavityFloorY = -0.92;

         const imperialRedMat = new THREE.MeshPhysicalMaterial({
            color: 0xa6121f,
            roughness: 0.18,
            metalness: 0.12,
            clearcoat: 1.0,
            clearcoatRoughness: 0.1,
            side: THREE.DoubleSide,
         });

         // Smooth curved amphora/urn wall profile with real hollow cavity
         const urnProfile: THREE.Vector2[] = [
            new THREE.Vector2(0, -1.34),
            new THREE.Vector2(1.06, -1.34),
            new THREE.Vector2(0.98, -1.16),
            new THREE.Vector2(1.36, -0.58),
            new THREE.Vector2(1.42, 0.08),
            new THREE.Vector2(1.16, 0.72),
            new THREE.Vector2(0.92, 1.06),
            new THREE.Vector2(1.05, 1.26),
            new THREE.Vector2(0.84, 1.26),
            new THREE.Vector2(0.78, 1.02),
            new THREE.Vector2(0.96, 0.1),
            new THREE.Vector2(0.84, -0.96),
            new THREE.Vector2(0, -0.96),
         ];

         const urnGeom = new THREE.LatheGeometry(urnProfile, 64);
         const urnMesh = new THREE.Mesh(urnGeom, imperialRedMat);
         urnMesh.castShadow = true;
         urnMesh.receiveShadow = true;
         this.containerGroup.add(urnMesh);

         // Dark inner cavity wall
         const cavityGeom = new THREE.CylinderGeometry(0.8, 0.82, 2.15, 36, 1, true);
         const cavityMesh = new THREE.Mesh(cavityGeom, darkCavityMat);
         cavityMesh.position.y = 0.12;
         this.containerGroup.add(cavityMesh);

         // Flared golden lip torus & golden foot ring
         const lipTorus = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.085, 20, 64), goldMat);
         lipTorus.rotation.x = Math.PI / 2;
         lipTorus.position.y = 1.26;
         this.containerGroup.add(lipTorus);

         const neckRing = new THREE.Mesh(new THREE.TorusGeometry(0.94, 0.035, 14, 56), goldMat);
         neckRing.rotation.x = Math.PI / 2;
         neckRing.position.y = 1.02;
         this.containerGroup.add(neckRing);

         const footPedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.18, 0.2, 56), goldMat);
         footPedestal.position.y = -1.32;
         this.containerGroup.add(footPedestal);

         // Twin sculpted 3D golden ring handles on left & right shoulders
         [-1, 1].forEach((dir) => {
            const boss = new THREE.Mesh(new THREE.SphereGeometry(0.14, 20, 20), goldMat);
            boss.position.set(dir * 1.38, 0.34, 0);
            this.containerGroup.add(boss);

            const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.048, 16, 36), goldMat);
            ring.position.set(dir * 1.5, 0.14, 0);
            ring.rotation.y = Math.PI / 2;
            ring.rotation.x = dir * 0.22;
            this.containerGroup.add(ring);
         });
         return;
      }

      if (visual.boxShape === 'custom_model_3d' && visual.boxModel3dUrl) {
         this.mouthInnerRadius = 0.82;
         this.mouthRimY = 1.28;
         this.cavityFloorY = -0.95;

         const expectedKey = this.appliedShapeKey;
         this.gltfLoader.load(
            visual.boxModel3dUrl,
            (gltf) => {
               if (this.isDisposed || this.appliedShapeKey !== expectedKey) {
                  return;
               }

               this.clearGroup(this.containerGroup);
               const model = gltf.scene;

               // Auto-fit arbitrary client .glb/.gltf model to standard jar height (2.72 units) centered at origin
               const bbox = new THREE.Box3().setFromObject(model);
               const size = new THREE.Vector3();
               const center = new THREE.Vector3();
               bbox.getSize(size);
               bbox.getCenter(center);

               const maxDim = Math.max(0.001, size.y);
               const scale = 2.72 / maxDim;
               model.scale.setScalar(scale);

               const scaledBox = new THREE.Box3().setFromObject(model);
               const scaledCenter = new THREE.Vector3();
               scaledBox.getCenter(scaledCenter);

               model.position.x -= scaledCenter.x;
               model.position.z -= scaledCenter.z;
               model.position.y -= (scaledBox.min.y + scaledBox.max.y) / 2;

               model.traverse((node) => {
                  if (node instanceof THREE.Mesh) {
                     node.castShadow = true;
                     node.receiveShadow = true;
                  }
               });

               this.mouthRimY = (scaledBox.max.y - scaledBox.min.y) / 2 - 0.06;
               this.containerGroup.add(model);
            },
            undefined,
            () => {
               // Fallback to traditional cylinder if GLB fails to load
               this.buildTraditionalCylinder3D(goldMat, darkCavityMat, null);
            },
         );
         return;
      }

      // Default: 'traditional_cylinder' OR 'custom_image' wrapped onto 3D cylinder shell
      this.buildTraditionalCylinder3D(
         goldMat,
         darkCavityMat,
         visual.boxShape === 'custom_image' ? visual.boxFrontImageUrl : null,
      );
   }

   private buildTraditionalCylinder3D(
      goldMat: THREE.MeshStandardMaterial,
      darkCavityMat: THREE.MeshStandardMaterial,
      customWrapImageUrl: string | null,
   ): void {
      this.mouthInnerRadius = 0.88;
      this.mouthRimY = 1.32;
      this.cavityFloorY = -0.98;

      const lacquerMat = new THREE.MeshPhysicalMaterial({
         color: customWrapImageUrl ? 0xffffff : 0xb21625,
         roughness: 0.2,
         metalness: 0.1,
         clearcoat: 1.0,
         clearcoatRoughness: 0.11,
         side: THREE.DoubleSide,
      });

      if (customWrapImageUrl) {
         this.textureLoader.load(customWrapImageUrl, (tex) => {
            tex.colorSpace = THREE.SRGBColorSpace;
            lacquerMat.map = tex;
            lacquerMat.needsUpdate = true;
         });
      }

      // Hollow 3D lacquer cylinder with real wall thickness
      const wallPoints = [
         new THREE.Vector2(0, -1.36),
         new THREE.Vector2(1.12, -1.36),
         new THREE.Vector2(1.1, 1.32),
         new THREE.Vector2(0.92, 1.32),
         new THREE.Vector2(0.9, -1.04),
         new THREE.Vector2(0, -1.04),
      ];
      const cylGeom = new THREE.LatheGeometry(wallPoints, 64);
      const cylMesh = new THREE.Mesh(cylGeom, lacquerMat);
      cylMesh.castShadow = true;
      cylMesh.receiveShadow = true;
      this.containerGroup.add(cylMesh);

      // Deep dark inner wooden cavity wall + bottom disc
      const innerWallGeom = new THREE.CylinderGeometry(0.91, 0.89, 2.34, 48, 1, true);
      const innerWallMesh = new THREE.Mesh(innerWallGeom, darkCavityMat);
      innerWallMesh.position.y = 0.14;
      this.containerGroup.add(innerWallMesh);

      const innerBottom = new THREE.Mesh(new THREE.CircleGeometry(0.9, 36), darkCavityMat);
      innerBottom.rotation.x = -Math.PI / 2;
      innerBottom.position.y = -1.02;
      this.containerGroup.add(innerBottom);

      // Thick 3D brushed-gold mouth rim torus + decorative upper/lower rings + pedestal base
      const mouthRim = new THREE.Mesh(new THREE.TorusGeometry(1.01, 0.095, 22, 64), goldMat);
      mouthRim.rotation.x = Math.PI / 2;
      mouthRim.position.y = 1.32;
      this.containerGroup.add(mouthRim);

      const upperBand = new THREE.Mesh(new THREE.TorusGeometry(1.105, 0.032, 14, 64), goldMat);
      upperBand.rotation.x = Math.PI / 2;
      upperBand.position.y = 0.88;
      this.containerGroup.add(upperBand);

      const lowerBand = new THREE.Mesh(new THREE.TorusGeometry(1.11, 0.032, 14, 64), goldMat);
      lowerBand.rotation.x = Math.PI / 2;
      lowerBand.position.y = -0.88;
      this.containerGroup.add(lowerBand);

      const basePedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.14, 1.22, 0.2, 64), goldMat);
      basePedestal.position.y = -1.32;
      this.containerGroup.add(basePedestal);
   }

   private async rebuildPlaque(visual: Types.Visual_Config): Promise<void> {
      const expectedKey = this.appliedPlaqueKey;
      this.clearGroup(this.plaqueGroup);

      const hasTitle = Boolean(visual.boxTitleText.trim());
      const hasEmblem = Boolean(visual.boxEmblemImageUrl);

      if ((!hasTitle && !hasEmblem) || (visual.boxShape === 'custom_model_3d' && visual.boxModel3dUrl)) {
         return;
      }

      if (visual.boxShape === 'custom_image' && visual.boxFrontImageUrl && !hasEmblem && !hasTitle) {
         return;
      }

      const tex = await buildPlaqueTexture(visual.boxTitleText, visual.boxEmblemImageUrl);
      if (this.isDisposed || this.appliedPlaqueKey !== expectedKey) {
         tex.dispose();
         return;
      }

      // Curved 3D plaque hugging the front (+Z) curvature of the jar
      const surfaceRadius =
         visual.boxShape === 'imperial_urn'
            ? 1.435
            : visual.boxShape === 'hexagonal_pavilion'
              ? 1.15
              : 1.125;

      const arcSpan = 0.86; // ~49 degrees across front face
      const plaqueGeom = new THREE.CylinderGeometry(
         surfaceRadius,
         surfaceRadius * (visual.boxShape === 'imperial_urn' ? 0.96 : 1),
         1.18,
         32,
         1,
         true,
         -arcSpan / 2,
         arcSpan,
      );

      const plaqueMat = new THREE.MeshStandardMaterial({
         map: tex,
         roughness: 0.28,
         metalness: 0.25,
         transparent: true,
      });

      const plaqueMesh = new THREE.Mesh(plaqueGeom, plaqueMat);
      plaqueMesh.position.y = 0.02;
      this.plaqueGroup.add(plaqueMesh);
   }

   private async updateStickTexture(
      stickImageUrl: string | null,
      stickImageFit: Types.Stick_Image_Fit,
   ): Promise<void> {
      const tex = await buildStickFaceTexture(stickImageUrl, stickImageFit);
      if (this.isDisposed) {
         tex.dispose();
         return;
      }

      if (this.sharedStickFaceMat.map) {
         this.sharedStickFaceMat.map.dispose();
      }

      this.sharedStickFaceMat.map = tex;
      this.sharedStickFaceMat.needsUpdate = true;

      this.sharedStickWinnerMat.map = tex;
      this.sharedStickWinnerMat.needsUpdate = true;
   }

   /**
    * Distributes `visualCount` 3D bamboo sticks organically inside the 3D circular/polygonal cavity
    * using concentric polar rings (Vogel golden-angle spiral) so they form a genuine 3D bouquet!
    */
   private rebuildSticksBundle(
      visualCount: number,
      risingWinnerCount: number,
      mouthWidthPercent: number,
   ): void {
      while (this.sticksGroup.children.length > 0) {
         this.sticksGroup.remove(this.sticksGroup.children[0]);
      }
      this.stickInstances = [];

      const count = Math.min(MAX_VISUAL_STICKS, Math.max(0, visualCount));
      if (count === 0) {
         return;
      }

      const mouthScale = Math.max(0.5, Math.min(1.22, mouthWidthPercent / 68));
      this.currentMouthScale = mouthScale;
      const maxFootRadius = this.mouthInnerRadius * 0.52 * mouthScale;

      // Pick well-distributed winning sticks across the 3D bundle
      const risingSet = new Set<number>();
      const targetRising = Math.min(count, Math.max(0, risingWinnerCount));
      if (targetRising > 0) {
         for (let r = 0; r < targetRising; r += 1) {
            const idx = Math.min(count - 1, Math.floor(((r + 0.35) * count) / targetRising));
            risingSet.add(idx);
         }
         let cursor = 0;
         while (risingSet.size < targetRising && cursor < count) {
            risingSet.add(cursor);
            cursor += 1;
         }
      }

      const goldenAngle = Math.PI * (3 - Math.sqrt(5));

      for (let i = 0; i < count; i += 1) {
         const isRisingWinner = risingSet.has(i);

         // Vogel spiral distribution of bottom feet on the inner cavity floor (x, z)
         const normR = count === 1 ? 0 : Math.sqrt((i + 0.45) / count);
         const theta = i * goldenAngle + (hashUnit(i * 19 + 3) - 0.5) * 0.35;
         const radialDist = normR * maxFootRadius;

         const x = Math.cos(theta) * radialDist;
         const z = Math.sin(theta) * radialDist;

         // Bottom foot rests near y = -0.66 inside cavity (stick height 2.48 -> top crown at ~ +1.82)
         const heightJitter = (hashUnit(i * 37 + 11) - 0.5) * 0.22;
         const y = -0.66 + heightJitter;

         // Sticks fan naturally outward from bottom foot toward the circular 3D mouth rim
         const leanStrength = 0.24 * normR;
         const rotZ = -Math.cos(theta) * leanStrength + (hashUnit(i * 53 + 7) - 0.5) * 0.06;
         const rotX = Math.sin(theta) * leanStrength + (hashUnit(i * 71 + 13) - 0.5) * 0.06;
         const rotY = (hashUnit(i * 29 + 5) - 0.5) * 0.7;

         const faceMat = isRisingWinner ? this.sharedStickWinnerMat : this.sharedStickFaceMat;
         const materials = [
            this.sharedStickSideMat,
            this.sharedStickSideMat,
            this.sharedStickSideMat,
            this.sharedStickSideMat,
            faceMat,
            faceMat,
         ];

         const mesh = new THREE.Mesh(this.sharedStickGeom, materials);
         mesh.position.set(x, y, z);
         mesh.rotation.set(rotX, rotY, rotZ);
         mesh.castShadow = true;
         this.sticksGroup.add(mesh);

         this.stickInstances.push({
            mesh,
            basePos: new THREE.Vector3(x, y, z),
            baseRotX: rotX,
            baseRotY: rotY,
            baseRotZ: rotZ,
            dynOffsetY: 0,
            velY: 0,
            dynRotX: 0,
            angVelX: 0,
            dynRotZ: 0,
            angVelZ: 0,
            dynRotY: 0,
            footJitterX: 0,
            footJitterZ: 0,
            inertiaMass: 0.72 + hashUnit(i * 83 + 17) * 0.65,
            bounceGain: 0.75 + hashUnit(i * 61 + 29) * 0.6,
            freqX: 11.5 + hashUnit(i * 41 + 9) * 7.5,
            freqZ: 13.0 + hashUnit(i * 47 + 31) * 8.5,
            freqTwist: 9.0 + hashUnit(i * 67 + 43) * 6.5,
            phaseSeed: hashUnit(i * 97 + 23) * Math.PI * 2,
            phaseSeed2: hashUnit(i * 109 + 59) * Math.PI * 2,
            isRisingWinner,
            flyStartPos: new THREE.Vector3(x, y, z),
            flyStartRot: new THREE.Euler(rotX, rotY, rotZ),
            flyVelocity: new THREE.Vector3(),
            flySpin: new THREE.Vector3(),
         });
      }
   }

   private prepareFlyingTrajectories(): void {
      const winners = this.stickInstances.filter((s) => s.isRisingWinner);
      const total = Math.max(1, winners.length);

      winners.forEach((stick, idx) => {
         stick.flyStartPos.copy(stick.mesh.position);
         stick.flyStartRot.copy(stick.mesh.rotation);

         const ratio = total === 1 ? 0.5 : idx / (total - 1);
         const centered = ratio - 0.5;
         const spreadX = total === 1 ? 0 : centered * Math.min(5.6, 1.8 + total * 0.36);
         const upwardY = 4.5 + (1 - Math.abs(centered)) * 1.4;
         const forwardZ = 3.2 + (idx % 3) * 0.45;

         stick.flyVelocity.set(spreadX, upwardY, forwardZ);
         stick.flySpin.set(-0.75, centered * 1.7, -centered * 1.45);
      });
   }

   private tick = (nowMs: number): void => {
      if (this.isDisposed) {
         return;
      }

      const dt = Math.min(0.035, Math.max(0.004, (nowMs - this.lastTickMs) / 1000));
      this.lastTickMs = nowMs;

      const elapsedMs = Math.max(0, nowMs - this.phaseStartedAtMs);
      const elapsedSec = elapsedMs / 1000;

      let targetPitch = 0;
      let targetZ = 0;
      let targetY = -0.85;
      let rockWave = 0;
      let cycleProgress = 0;

      if (this.currentPhase === 'SHAKING') {
         const ramp = Math.min(1, elapsedMs / 320);
         const smoothRamp = ramp * ramp * (3 - 2 * ramp);

         cycleProgress = (elapsedMs % SHAKE_CYCLE_MS) / SHAKE_CYCLE_MS;

         if (cycleProgress < 0.48) {
            const t = cycleProgress / 0.48;
            rockWave = Math.sin(t * Math.PI * 0.5);
         } else if (cycleProgress < 0.78) {
            const t = (cycleProgress - 0.48) / 0.3;
            rockWave = Math.cos(t * Math.PI) * 0.75 + 0.25;
         } else {
            const t = (cycleProgress - 0.78) / 0.22;
            rockWave = -0.5 * (1 - t * t * (3 - 2 * t));
         }

         const baseForwardLean = -0.16;
         const rockAngle = -0.16 * rockWave;

         targetPitch = (baseForwardLean + rockAngle) * smoothRamp;
         targetZ = (-0.24 * rockWave - 0.06) * smoothRamp;
         targetY = -0.85 + (-0.035 * rockWave) * smoothRamp;
      }

      // Critically damped jar posture + measure live angular velocity & acceleration for stick inertia!
      const prevPitch = this.currentPitchRad;
      this.currentPitchRad += (targetPitch - this.currentPitchRad) * 0.24;
      this.currentPosZ += (targetZ - this.currentPosZ) * 0.24;
      this.currentPosY += (targetY - this.currentPosY) * 0.24;

      const pitchVel = (this.currentPitchRad - prevPitch) / dt;
      const pitchAccel = (pitchVel - this.prevPitchVel) / dt;
      this.prevPitchVel = pitchVel;

      this.boxPivotGroup.rotation.set(this.currentPitchRad, 0, 0);
      this.boxPivotGroup.position.set(0, this.currentPosY, this.currentPosZ);

      // Simulate individual 3D physical dynamics for EVERY fortune stick entity inside the jar!
      const maxRimRadius = this.mouthInnerRadius * 0.79 * this.currentMouthScale;

      if (this.currentPhase === 'SHAKING') {
         const pullImpulse = Math.max(0, -rockWave);
         const completedCycles = Math.floor(elapsedMs / SHAKE_CYCLE_MS);
         const totalAutoCycles = Math.max(1, Math.round(AUTO_SHAKE_DURATION_MS / SHAKE_CYCLE_MS));

         const cycleStepProgress =
            cycleProgress < 0.48
               ? completedCycles
               : completedCycles + Math.min(1, (cycleProgress - 0.48) / 0.3);

         const normalizedRise =
            this.currentShakeMode === 'auto'
               ? Math.min(1, cycleStepProgress / totalAutoCycles)
               : Math.min(0.82, cycleStepProgress / 3.2);

         this.stickInstances.forEach((stick) => {
            // 1. Real Newtonian angular inertia against jar pitch acceleration + gravity slosh + neighbor chatter
            const inertialTorqueX = (-pitchAccel * 0.042) / stick.inertiaMass;
            const gravitySloshX = -this.currentPitchRad * 3.8;
            const chatterTorqueX =
               Math.sin(elapsedSec * stick.freqX + stick.phaseSeed) * 2.9 +
               Math.cos(elapsedSec * (stick.freqX * 1.63) + stick.phaseSeed2) * 1.5;

            // Sideways (Z-rotation) scatter from round wall glancing & stick-to-stick collisions
            const chatterTorqueZ =
               Math.sin(elapsedSec * stick.freqZ + stick.phaseSeed2) * 3.2 +
               Math.cos(elapsedSec * (stick.freqZ * 1.41) + stick.phaseSeed) * 1.7 +
               Math.sin(stick.phaseSeed) * Math.abs(pitchVel) * 1.1;

            const springRestoreX = -stick.dynRotX * 26;
            const springRestoreZ = -stick.dynRotZ * 28;

            stick.angVelX += (inertialTorqueX + gravitySloshX + chatterTorqueX + springRestoreX) * dt;
            stick.angVelZ += (chatterTorqueZ + springRestoreZ) * dt;

            const angDamping = Math.exp(-7.2 * dt);
            stick.angVelX *= angDamping;
            stick.angVelZ *= angDamping;

            stick.dynRotX += stick.angVelX * dt;
            stick.dynRotZ += stick.angVelZ * dt;

            // Lively axial twist flutter as flat bamboo slats clatter edge-to-edge
            stick.dynRotY =
               Math.sin(elapsedSec * stick.freqTwist + stick.phaseSeed) * 0.22 +
               Math.cos(elapsedSec * (stick.freqTwist * 0.7) + stick.phaseSeed2) * 0.12;

            // 2. Individual vertical hop & wooden floor bounce (asynchronous per stick!)
            const hopTrigger =
               pullImpulse * 5.8 * stick.bounceGain +
               Math.max(0, Math.sin(elapsedSec * (stick.freqX * 0.85) + stick.phaseSeed)) * 2.6 * stick.bounceGain;

            if (stick.isRisingWinner) {
               const targetClimb = normalizedRise * 0.94;
               const floorY = targetClimb;
               stick.velY += (hopTrigger * 0.85 - 15.5) * dt;
               stick.dynOffsetY += stick.velY * dt;

               if (stick.dynOffsetY < floorY) {
                  stick.dynOffsetY = floorY;
                  stick.velY = Math.abs(stick.velY) * 0.32;
               } else if (stick.dynOffsetY > floorY + 0.22) {
                  stick.dynOffsetY = floorY + 0.22;
                  stick.velY *= -0.25;
               }
            } else {
               stick.velY += (hopTrigger - 18.0) * dt;
               stick.dynOffsetY += stick.velY * dt;

               if (stick.dynOffsetY < -0.02) {
                  stick.dynOffsetY = -0.02;
                  stick.velY = Math.abs(stick.velY) * 0.42;
               } else if (stick.dynOffsetY > 0.28) {
                  stick.dynOffsetY = 0.28;
                  stick.velY *= -0.3;
               }
            }

            // Subtle foot slide on the inner cavity floor
            stick.footJitterX = Math.sin(elapsedSec * stick.freqZ * 0.6 + stick.phaseSeed) * 0.035;
            stick.footJitterZ =
               Math.cos(elapsedSec * stick.freqX * 0.6 + stick.phaseSeed2) * 0.035 - rockWave * 0.03;

            const curFootX = stick.basePos.x + stick.footJitterX;
            const curFootY = stick.basePos.y + stick.dynOffsetY;
            const curFootZ = stick.basePos.z + stick.footJitterZ;

            // Straighten rising winner sticks slightly as they climb high out of the mouth
            const riseStraighten = stick.isRisingWinner ? 1 - normalizedRise * 0.4 : 1;
            let totalRotX = stick.baseRotX * riseStraighten + stick.dynRotX * (stick.isRisingWinner ? 0.72 : 1);
            let totalRotZ = stick.baseRotZ * riseStraighten + stick.dynRotZ * (stick.isRisingWinner ? 0.72 : 1);

            // 3. Elastic 3D Circular Mouth Rim Collision: sticks hit the inner rim & bounce inward (never clip wall!)
            const dyToMouth = Math.max(0.5, this.mouthRimY - curFootY);
            const mouthX = curFootX - Math.sin(totalRotZ) * dyToMouth;
            const mouthZ = curFootZ + Math.sin(totalRotX) * dyToMouth;
            const radialAtMouth = Math.hypot(mouthX, mouthZ);

            if (radialAtMouth > maxRimRadius && radialAtMouth > 0.0001) {
               const clampRatio = maxRimRadius / radialAtMouth;
               const clampedMouthX = mouthX * clampRatio;
               const clampedMouthZ = mouthZ * clampRatio;

               const sinZ = Math.max(-0.65, Math.min(0.65, (curFootX - clampedMouthX) / dyToMouth));
               const sinX = Math.max(-0.65, Math.min(0.65, (clampedMouthZ - curFootZ) / dyToMouth));

               totalRotZ = Math.asin(sinZ);
               totalRotX = Math.asin(sinX);
               stick.dynRotZ = totalRotZ - stick.baseRotZ * riseStraighten;
               stick.dynRotX = totalRotX - stick.baseRotX * riseStraighten;

               // Elastic rebound off the wooden/gold rim!
               stick.angVelX *= -0.48;
               stick.angVelZ *= -0.48;
            }

            stick.mesh.position.set(curFootX, curFootY, curFootZ);
            stick.mesh.rotation.set(totalRotX, stick.baseRotY + stick.dynRotY, totalRotZ);
         });
      } else if (this.currentPhase === 'FLYING_OUT') {
         const flyT = Math.min(1, elapsedMs / FLY_OUT_DURATION_MS);
         const easeOut = 1 - Math.pow(1 - flyT, 2.4);

         this.stickInstances.forEach((stick) => {
            if (stick.isRisingWinner) {
               stick.mesh.position.set(
                  stick.flyStartPos.x + stick.flyVelocity.x * easeOut,
                  stick.flyStartPos.y + stick.flyVelocity.y * easeOut - 1.1 * flyT * flyT,
                  stick.flyStartPos.z + stick.flyVelocity.z * easeOut,
               );
               stick.mesh.rotation.set(
                  stick.flyStartRot.x + stick.flySpin.x * easeOut,
                  stick.flyStartRot.y + stick.flySpin.y * easeOut,
                  stick.flyStartRot.z + stick.flySpin.z * easeOut,
               );
            } else {
               // Remaining non-winning sticks settle organically with damped spring physics after launch!
               stick.angVelX = (stick.angVelX - stick.dynRotX * 32 * dt) * Math.exp(-9 * dt);
               stick.angVelZ = (stick.angVelZ - stick.dynRotZ * 32 * dt) * Math.exp(-9 * dt);
               stick.dynRotX += stick.angVelX * dt;
               stick.dynRotZ += stick.angVelZ * dt;
               stick.dynRotY *= Math.exp(-10 * dt);
               stick.dynOffsetY *= Math.exp(-12 * dt);
               stick.footJitterX *= Math.exp(-12 * dt);
               stick.footJitterZ *= Math.exp(-12 * dt);

               stick.mesh.position.set(
                  stick.basePos.x + stick.footJitterX,
                  stick.basePos.y + stick.dynOffsetY,
                  stick.basePos.z + stick.footJitterZ,
               );
               stick.mesh.rotation.set(
                  stick.baseRotX + stick.dynRotX,
                  stick.baseRotY + stick.dynRotY,
                  stick.baseRotZ + stick.dynRotZ,
               );
            }
         });
      } else {
         // IDLE or REVEALED: smooth damped physical settle to resting bouquet
         const decay = Math.exp(-10 * dt);
         this.stickInstances.forEach((stick) => {
            stick.angVelX = (stick.angVelX - stick.dynRotX * 30 * dt) * decay;
            stick.angVelZ = (stick.angVelZ - stick.dynRotZ * 30 * dt) * decay;
            stick.dynRotX += stick.angVelX * dt;
            stick.dynRotZ += stick.angVelZ * dt;
            stick.dynRotY *= decay;
            stick.dynOffsetY *= decay;
            stick.velY = 0;
            stick.footJitterX *= decay;
            stick.footJitterZ *= decay;

            stick.mesh.position.set(
               stick.basePos.x + stick.footJitterX,
               stick.basePos.y + stick.dynOffsetY,
               stick.basePos.z + stick.footJitterZ,
            );
            stick.mesh.rotation.set(
               stick.baseRotX + stick.dynRotX,
               stick.baseRotY + stick.dynRotY,
               stick.baseRotZ + stick.dynRotZ,
            );
         });
      }

      // Synchronize ground contact shadow position & spread with 3D tilt & Z depth
      const shadowShiftZ = this.currentPosZ * 0.85 + this.currentPitchRad * 0.9;
      const shadowScale = 1 + this.currentPosZ * 0.18;
      this.shadowMesh.position.z = shadowShiftZ;
      this.shadowMesh.scale.set(shadowScale, shadowScale * (1 - Math.abs(this.currentPitchRad) * 0.15), 1);

      this.controls.update();
      this.renderer.render(this.scene, this.camera);
      this.animFrameId = window.requestAnimationFrame(this.tick);
   };

   public dispose(): void {
      if (this.isDisposed) {
         return;
      }
      this.isDisposed = true;

      window.cancelAnimationFrame(this.animFrameId);
      this.resizeObserver?.disconnect();
      this.controls.dispose();

      this.clearGroup(this.containerGroup);
      this.clearGroup(this.plaqueGroup);

      while (this.sticksGroup.children.length > 0) {
         this.sticksGroup.remove(this.sticksGroup.children[0]);
      }

      this.sharedStickGeom.dispose();
      if (this.sharedStickFaceMat.map) {
         this.sharedStickFaceMat.map.dispose();
      }
      this.sharedStickSideMat.dispose();
      this.sharedStickFaceMat.dispose();
      this.sharedStickWinnerMat.dispose();

      if (this.shadowMesh.geometry) {
         this.shadowMesh.geometry.dispose();
      }
      if (this.shadowMesh.material instanceof THREE.MeshBasicMaterial) {
         this.shadowMesh.material.map?.dispose();
         this.shadowMesh.material.dispose();
      }

      this.envTexture?.dispose();
      this.renderer.dispose();
   }
}

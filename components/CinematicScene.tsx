'use client'

import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import type { ThemeMode } from '@/types/portfolio'

interface CinematicSceneProps {
  /** Active color grade ('light' or 'dark') */
  theme: ThemeMode
  /** Normalized scroll progress callback (0..1) for synced HUD/chapters */
  onProgress?: (progress: number) => void
  /** Total career milestones to illuminate along the spline */
  milestoneCount?: number
}

const TERRAIN_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform float uVelocity;
  uniform float uPixelRatio;
  attribute float aSeed;
  varying float vElevation;
  varying float vDist;
  varying float vSeed;

  float ridge(vec2 p, float t) {
    float h = 0.0;
    h += sin(p.x * 0.23 + t * 0.34) * cos(p.y * 0.21 - t * 0.24) * 1.55;
    h += sin(p.x * 0.50 - p.y * 0.32 + t * 0.52) * 0.68;
    h += cos(p.x * 0.14 + p.y * 0.17 + uScroll * 2.4) * 1.15;
    // Diagonal upward summit slope symbolizing organic SEO climb
    float climb = smoothstep(-18.0, 22.0, p.x * 0.72 - p.y * 0.45) * 4.55;
    // Sculptural peak around (9.5, -7.5)
    float peakDist = length(p - vec2(9.5, -7.5));
    float peak = exp(-peakDist * peakDist * 0.015) * 5.4;
    return h + climb + peak - 2.6;
  }

  void main() {
    vec3 pos = position;
    float h = ridge(pos.xz, uTime);
    pos.y += h;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    float dist = -mvPos.z;
    vDist = dist;
    vElevation = smoothstep(-3.8, 7.6, pos.y);
    vSeed = aSeed;

    float pulse = 1.0 + 0.18 * sin(uTime * 1.85 + aSeed * 18.0);
    float size = (20.0 + vElevation * 24.0 + min(abs(uVelocity) * 11.0, 14.0)) * pulse * uPixelRatio;
    gl_PointSize = clamp(size / max(dist, 1.0), 1.2, 10.5);
    gl_Position = projectionMatrix * mvPos;
  }
`

const TERRAIN_FRAGMENT = /* glsl */ `
  uniform float uScroll;
  uniform float uIsDark;
  varying float vElevation;
  varying float vDist;
  varying float vSeed;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;

    float alpha = smoothstep(0.5, 0.07, d);

    // Dark obsidian cinema palette: deep teal -> seafoam mint -> crest aqua
    vec3 dLow = vec3(0.04, 0.25, 0.34);
    vec3 dMid = vec3(0.18, 0.72, 0.68);
    vec3 dHigh = vec3(0.40, 0.95, 0.81);
    vec3 dCrest = vec3(0.84, 1.00, 0.96);

    vec3 darkCol = mix(dLow, dMid, smoothstep(0.0, 0.45, vElevation));
    darkCol = mix(darkCol, dHigh, smoothstep(0.42, 0.82, vElevation));
    darkCol = mix(darkCol, dCrest, smoothstep(0.78, 1.0, vElevation));

    // Light glacial pearl palette: deep ink teal -> emerald -> bright aqua -> mint peak
    vec3 lLow = vec3(0.03, 0.26, 0.32);
    vec3 lMid = vec3(0.04, 0.56, 0.47);
    vec3 lHigh = vec3(0.11, 0.74, 0.62);
    vec3 lCrest = vec3(0.28, 0.86, 0.74);

    vec3 lightCol = mix(lLow, lMid, smoothstep(0.0, 0.42, vElevation));
    lightCol = mix(lightCol, lHigh, smoothstep(0.40, 0.80, vElevation));
    lightCol = mix(lightCol, lCrest, smoothstep(0.78, 1.0, vElevation));

    vec3 col = mix(lightCol, darkCol, uIsDark);

    float fog = 1.0 - smoothstep(14.0, 56.0, vDist);
    float shimmer = 0.08 * sin(uScroll * 6.283 + vSeed * 12.0);
    float darkAlpha = alpha * fog * (0.30 + vElevation * 0.70 + shimmer) * 0.92;
    float lightAlpha = alpha * fog * (0.28 + vElevation * 0.56 + shimmer * 0.5) * 0.78;

    gl_FragColor = vec4(col, mix(lightAlpha, darkAlpha, uIsDark));
  }
`

const STAR_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  attribute float aScale;
  varying float vAlpha;

  void main() {
    vec3 pos = position;
    pos.y += sin(uTime * 0.35 + pos.x * 0.25) * 0.28;
    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = clamp((17.0 * aScale * uPixelRatio) / max(-mvPos.z, 1.0), 1.2, 5.5);
    vAlpha = 0.28 + 0.45 * sin(uTime * 1.15 + aScale * 30.0);
    gl_Position = projectionMatrix * mvPos;
  }
`

const STAR_FRAGMENT = /* glsl */ `
  uniform float uIsDark;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float soft = smoothstep(0.5, 0.0, d);
    vec3 col = mix(vec3(0.05, 0.54, 0.46), vec3(0.48, 0.95, 0.88), uIsDark);
    float opacity = mix(0.32, 0.65, uIsDark);
    gl_FragColor = vec4(col, soft * vAlpha * opacity);
  }
`

export default function CinematicScene({
  theme,
  onProgress,
  milestoneCount = 6,
}: CinematicSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const themeRef = useRef<ThemeMode>(theme)
  const [webglFailed, setWebglFailed] = useState(false)

  useEffect(() => {
    themeRef.current = theme
  }, [theme])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      })
    } catch {
      setWebglFailed(true)
      return
    }

    const isCompactDevice = window.innerWidth <= 768
    const dpr = Math.min(window.devicePixelRatio || 1, isCompactDevice ? 1.5 : 1.75)
    renderer.setPixelRatio(dpr)
    renderer.setSize(window.innerWidth, window.innerHeight)

    const darkBg = new THREE.Color(0x070c13)
    const lightBg = new THREE.Color(0xedf6f4)
    const currentBg = (themeRef.current === 'dark' ? darkBg : lightBg).clone()
    renderer.setClearColor(currentBg, 1)

    container.innerHTML = ''
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const fog = new THREE.FogExp2(currentBg.getHex(), themeRef.current === 'dark' ? 0.022 : 0.019)
    scene.fog = fog

    const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 120)
    const worldGroup = new THREE.Group()
    scene.add(worldGroup)

    // Lighting that adapts between Dark obsidian & Light sunlit glacial mode
    const ambient = new THREE.AmbientLight(0x163847, 1.4)
    scene.add(ambient)
    const keyLight = new THREE.PointLight(0x65f1cf, 42, 48, 1.5)
    keyLight.position.set(10, 11, -6)
    scene.add(keyLight)
    const fillLight = new THREE.PointLight(0x1b8fb3, 28, 46, 1.5)
    fillLight.position.set(-14, 6, 12)
    scene.add(fillLight)

    // 1. Shader Particle Terrain (adaptive density for silky mobile/desktop FPS)
    const cols = isCompactDevice ? 86 : 124
    const rows = isCompactDevice ? 54 : 80
    const totalPts = cols * rows
    const positions = new Float32Array(totalPts * 3)
    const seeds = new Float32Array(totalPts)

    let ptr = 0
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = (c / (cols - 1) - 0.5) * 58
        const z = (r / (rows - 1) - 0.5) * 44
        positions[ptr * 3] = x
        positions[ptr * 3 + 1] = 0
        positions[ptr * 3 + 2] = z
        seeds[ptr] = Math.sin(c * 12.9898 + r * 78.233) * 0.5 + 0.5
        ptr++
      }
    }

    const terrainGeo = new THREE.BufferGeometry()
    terrainGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    terrainGeo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1))

    let isDarkFloat = themeRef.current === 'dark' ? 1 : 0

    const terrainUniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uVelocity: { value: 0 },
      uPixelRatio: { value: dpr },
      uIsDark: { value: isDarkFloat },
    }

    const terrainMat = new THREE.ShaderMaterial({
      vertexShader: TERRAIN_VERTEX,
      fragmentShader: TERRAIN_FRAGMENT,
      uniforms: terrainUniforms,
      transparent: true,
      depthWrite: false,
      blending: themeRef.current === 'dark' ? THREE.AdditiveBlending : THREE.NormalBlending,
    })

    const terrainPoints = new THREE.Points(terrainGeo, terrainMat)
    terrainPoints.position.set(1.5, -2.5, -2)
    worldGroup.add(terrainPoints)

    // 2. Horizon Contour Wireframe Grid
    const gridPlaneGeo = new THREE.PlaneGeometry(66, 48, 40, 30)
    gridPlaneGeo.rotateX(-Math.PI / 2)
    const gridPos = gridPlaneGeo.attributes.position
    for (let i = 0; i < gridPos.count; i++) {
      const gx = gridPos.getX(i)
      const gz = gridPos.getZ(i)
      const climb = THREE.MathUtils.smoothstep(gx * 0.72 - gz * 0.45, -18, 22) * 3.85
      const peakDist = Math.hypot(gx - 9.5, gz + 7.5)
      const peak = Math.exp(-peakDist * peakDist * 0.015) * 4.8
      gridPos.setY(i, climb + peak - 5.3 + Math.sin(gx * 0.28) * Math.cos(gz * 0.24) * 0.9)
    }
    const gridWireMat = new THREE.MeshBasicMaterial({
      color: themeRef.current === 'dark' ? 0x165e6d : 0x0b7b6c,
      wireframe: true,
      transparent: true,
      opacity: themeRef.current === 'dark' ? 0.14 : 0.095,
    })
    const gridWire = new THREE.Mesh(gridPlaneGeo, gridWireMat)
    gridWire.position.set(1.5, -0.4, -2)
    worldGroup.add(gridWire)

    // 3. Ascending SEO Growth Trajectory Spline + Traveling Pulses
    const growthPoints = [
      new THREE.Vector3(-11, -3.4, 8),
      new THREE.Vector3(-5.8, -1.9, 5.2),
      new THREE.Vector3(-1.4, -0.5, 2.5),
      new THREE.Vector3(2.8, 0.9, -0.8),
      new THREE.Vector3(6.4, 3.1, -4.4),
      new THREE.Vector3(9.8, 5.9, -7.8),
    ]
    const growthCurve = new THREE.CatmullRomCurve3(growthPoints)
    const tubeGeo = new THREE.TubeGeometry(growthCurve, 128, 0.072, 10, false)
    const tubeMat = new THREE.MeshBasicMaterial({
      color: themeRef.current === 'dark' ? 0x65f1cf : 0x0a8c72,
      transparent: true,
      opacity: 0.78,
    })
    const growthTube = new THREE.Mesh(tubeGeo, tubeMat)
    worldGroup.add(growthTube)

    const pulseGeo = new THREE.SphereGeometry(0.19, 14, 14)
    const pulseMat = new THREE.MeshBasicMaterial({
      color: themeRef.current === 'dark' ? 0xd9fff6 : 0x05403e,
    })
    const pulses: THREE.Mesh[] = []
    for (let i = 0; i < 4; i++) {
      const m = new THREE.Mesh(pulseGeo, pulseMat)
      worldGroup.add(m)
      pulses.push(m)
    }

    // Milestone beacons & architectural glass monoliths
    const monolithGroup = new THREE.Group()
    worldGroup.add(monolithGroup)
    const nodeGeo = new THREE.SphereGeometry(0.24, 16, 16)
    const haloGeo = new THREE.RingGeometry(0.4, 0.52, 32)
    const monolithMat = new THREE.MeshStandardMaterial({
      color: themeRef.current === 'dark' ? 0x0b2530 : 0xcdece5,
      metalness: themeRef.current === 'dark' ? 0.65 : 0.25,
      roughness: 0.25,
      transparent: true,
      opacity: themeRef.current === 'dark' ? 0.36 : 0.42,
    })
    const edgeMat = new THREE.LineBasicMaterial({
      color: themeRef.current === 'dark' ? 0x65f1cf : 0x09816b,
      transparent: true,
      opacity: themeRef.current === 'dark' ? 0.45 : 0.52,
    })

    const count = Math.max(3, Math.min(8, milestoneCount))
    const halos: THREE.Mesh[] = []
    const nodes: THREE.Mesh[] = []
    const monoliths: THREE.Mesh[] = []

    for (let i = 0; i < count; i++) {
      const t = i / (count - 1)
      const pt = growthCurve.getPoint(t)

      const nodeMat = new THREE.MeshBasicMaterial({
        color:
          themeRef.current === 'dark'
            ? i === count - 1
              ? 0xc8fff1
              : 0x65f1cf
            : i === count - 1
            ? 0x053d38
            : 0x0b8f74,
      })
      const node = new THREE.Mesh(nodeGeo, nodeMat)
      node.position.copy(pt)
      monolithGroup.add(node)
      nodes.push(node)

      const halo = new THREE.Mesh(
        haloGeo,
        new THREE.MeshBasicMaterial({
          color: themeRef.current === 'dark' ? 0x65f1cf : 0x0b8f74,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: i === count - 1 ? 0.85 : 0.42,
        })
      )
      halo.position.copy(pt)
      monolithGroup.add(halo)
      halos.push(halo)

      const pillarHeight = 2.6 + t * 5.2
      const boxGeo = new THREE.BoxGeometry(0.7, pillarHeight, 0.7)
      const pillar = new THREE.Mesh(boxGeo, monolithMat)
      pillar.position.set(pt.x, pt.y - pillarHeight * 0.5 - 0.55, pt.z)
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(boxGeo), edgeMat)
      pillar.add(edges)
      monolithGroup.add(pillar)
      monoliths.push(pillar)
    }

    // 4. Summit Orbital AEO / GEO Rings & Core Beacon
    const summitGroup = new THREE.Group()
    summitGroup.position.set(9.8, 6.2, -7.8)
    worldGroup.add(summitGroup)

    const ring1Mat = new THREE.MeshBasicMaterial({ color: 0x0a8c72, transparent: true, opacity: 0.65 })
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.028, 16, 108), ring1Mat)
    ring1.rotation.x = Math.PI * 0.38
    summitGroup.add(ring1)

    const ring2Mat = new THREE.MeshBasicMaterial({ color: 0x168da6, transparent: true, opacity: 0.38 })
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.02, 12, 108), ring2Mat)
    ring2.rotation.y = Math.PI * 0.25
    ring2.rotation.x = -Math.PI * 0.2
    summitGroup.add(ring2)

    const ring3Mat = new THREE.MeshBasicMaterial({ color: 0x0b8c72, transparent: true, opacity: 0.22 })
    const ring3 = new THREE.Mesh(new THREE.TorusGeometry(4.5, 0.014, 12, 120), ring3Mat)
    ring3.rotation.x = Math.PI * 0.5
    summitGroup.add(ring3)

    const coreGeo = new THREE.IcosahedronGeometry(0.98, 1)
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x0b594d,
      emissive: 0x1eb89c,
      emissiveIntensity: 0.45,
      metalness: 0.72,
      roughness: 0.22,
      transparent: true,
      opacity: 0.84,
    })
    const core = new THREE.Mesh(coreGeo, coreMat)
    const coreWireMat = new THREE.LineBasicMaterial({ color: 0x65f1cf, transparent: true, opacity: 0.82 })
    const coreWire = new THREE.LineSegments(new THREE.EdgesGeometry(coreGeo), coreWireMat)
    core.add(coreWire)
    summitGroup.add(core)

    // 5. Ambient Data Motes / Starfield (adaptive count)
    const starCount = isCompactDevice ? 650 : 1150
    const starPos = new Float32Array(starCount * 3)
    const starScale = new Float32Array(starCount)
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 86
      starPos[i * 3 + 1] = (Math.random() - 0.2) * 38
      starPos[i * 3 + 2] = (Math.random() - 0.5) * 72
      starScale[i] = 0.35 + Math.random() * 1.4
    }
    const starGeo = new THREE.BufferGeometry()
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3))
    starGeo.setAttribute('aScale', new THREE.BufferAttribute(starScale, 1))
    const starUniforms = {
      uTime: { value: 0 },
      uPixelRatio: { value: dpr },
      uIsDark: { value: isDarkFloat },
    }
    const starMat = new THREE.ShaderMaterial({
      vertexShader: STAR_VERTEX,
      fragmentShader: STAR_FRAGMENT,
      uniforms: starUniforms,
      transparent: true,
      depthWrite: false,
      blending: themeRef.current === 'dark' ? THREE.AdditiveBlending : THREE.NormalBlending,
    })
    const stars = new THREE.Points(starGeo, starMat)
    scene.add(stars)

    // 6. Sweeping EverSwap-Style Camera Spline Movie Path
    const cameraPath = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.0, 4.7, 17.6),   // 0.00 Hero — sweeping summit vista
      new THREE.Vector3(-12.6, 8.4, 11.8),  // 0.20 Expertise — cinematic valley flyover
      new THREE.Vector3(-2.4, 4.5, 9.0),    // 0.42 Experience — dolly alongside monoliths
      new THREE.Vector3(14.4, 8.9, 3.6),    // 0.64 Skills & Education — wide orbital climb
      new THREE.Vector3(17.2, 11.6, -2.6),  // 0.84 About — elevated horizon pan
      new THREE.Vector3(7.0, 8.3, 1.0),     // 1.00 Contact — summit beacon climax
    ])

    const lookPath = new THREE.CatmullRomCurve3([
      new THREE.Vector3(4.5, 1.2, -1.5),
      new THREE.Vector3(2.8, 0.2, -2.5),
      new THREE.Vector3(3.2, 1.5, -2.0),
      new THREE.Vector3(8.5, 5.2, -6.8),
      new THREE.Vector3(6.5, 4.0, -7.5),
      new THREE.Vector3(9.8, 6.0, -7.8),
    ])

    let targetScroll = 0
    let smoothScroll = 0
    let prevSmooth = 0
    let mouseX = 0
    let mouseY = 0
    let smoothMouseX = 0
    let smoothMouseY = 0
    let lastReported = -1
    let lastBlendingDark = themeRef.current === 'dark'
    let themeSettled = false
    let pageVisible = !document.hidden
    let rafId = 0

    // Target colors for smooth color grading lerp
    const cDarkGrid = new THREE.Color(0x165e6d)
    const cLightGrid = new THREE.Color(0x0b7b6c)
    const cDarkMint = new THREE.Color(0x65f1cf)
    const cLightEmerald = new THREE.Color(0x0a8c72)
    const cDarkPulse = new THREE.Color(0xd9fff6)
    const cLightPulse = new THREE.Color(0x06413f)
    const cDarkMono = new THREE.Color(0x0b2530)
    const cLightMono = new THREE.Color(0xcdece5)
    const cDarkRing2 = new THREE.Color(0x8cddff)
    const cLightRing2 = new THREE.Color(0x0f7d99)
    const cDarkAmbient = new THREE.Color(0x163847)
    const cLightAmbient = new THREE.Color(0xd6f2ec)
    const cDarkCoreWire = new THREE.Color(0xbaffef)
    const cLightCoreWire = new THREE.Color(0x044b41)

    const updateScrollTarget = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      targetScroll = THREE.MathUtils.clamp(window.scrollY / maxScroll, 0, 1)
    }

    const onPointerMove = (e: PointerEvent) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2
    }

    const onResize = () => {
      const w = window.innerWidth
      const h = window.innerHeight
      const nextDpr = Math.min(window.devicePixelRatio || 1, w <= 768 ? 1.5 : 1.75)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setPixelRatio(nextDpr)
      renderer.setSize(w, h)
      terrainUniforms.uPixelRatio.value = nextDpr
      starUniforms.uPixelRatio.value = nextDpr
    }

    const onVisibility = () => {
      pageVisible = !document.hidden
      if (pageVisible && !reduceMotion && !rafId) {
        clock.getDelta()
        rafId = requestAnimationFrame(animate)
      }
    }

    const onContextLost = (e: Event) => {
      e.preventDefault()
      setWebglFailed(true)
    }

    renderer.domElement.addEventListener('webglcontextlost', onContextLost)
    window.addEventListener('scroll', updateScrollTarget, { passive: true })
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('resize', onResize)
    document.addEventListener('visibilitychange', onVisibility)
    updateScrollTarget()

    const camPos = new THREE.Vector3()
    const lookTarget = new THREE.Vector3()
    const clock = new THREE.Clock()

    const renderFrame = (time: number, instantTheme = false) => {
      const wantDark = themeRef.current === 'dark'
      const targetDark = wantDark ? 1 : 0
      const lerpRate = instantTheme ? 1 : 0.08

      isDarkFloat += (targetDark - isDarkFloat) * lerpRate
      terrainUniforms.uIsDark.value = isDarkFloat
      starUniforms.uIsDark.value = isDarkFloat

      if (wantDark !== lastBlendingDark) {
        lastBlendingDark = wantDark
        themeSettled = false
        terrainMat.blending = wantDark ? THREE.AdditiveBlending : THREE.NormalBlending
        terrainMat.needsUpdate = true
        starMat.blending = wantDark ? THREE.AdditiveBlending : THREE.NormalBlending
        starMat.needsUpdate = true
      }

      // Skip material color lerps once theme grade has settled (saves CPU/GC per frame)
      if (!themeSettled || instantTheme || Math.abs(targetDark - isDarkFloat) > 0.002) {
        currentBg.lerp(wantDark ? darkBg : lightBg, lerpRate)
        renderer.setClearColor(currentBg, 1)
        fog.color.copy(currentBg)
        fog.density = THREE.MathUtils.lerp(fog.density, wantDark ? 0.022 : 0.0185, lerpRate)

        gridWireMat.color.lerp(wantDark ? cDarkGrid : cLightGrid, lerpRate)
        gridWireMat.opacity = THREE.MathUtils.lerp(gridWireMat.opacity, wantDark ? 0.14 : 0.095, lerpRate)

        tubeMat.color.lerp(wantDark ? cDarkMint : cLightEmerald, lerpRate)
        pulseMat.color.lerp(wantDark ? cDarkPulse : cLightPulse, lerpRate)

        monolithMat.color.lerp(wantDark ? cDarkMono : cLightMono, lerpRate)
        monolithMat.opacity = THREE.MathUtils.lerp(monolithMat.opacity, wantDark ? 0.36 : 0.48, lerpRate)
        edgeMat.color.lerp(wantDark ? cDarkMint : cLightEmerald, lerpRate)

        ring1Mat.color.lerp(wantDark ? cDarkMint : cLightEmerald, lerpRate)
        ring2Mat.color.lerp(wantDark ? cDarkRing2 : cLightRing2, lerpRate)
        ring3Mat.color.lerp(wantDark ? cDarkMint : cLightEmerald, lerpRate)
        coreWireMat.color.lerp(wantDark ? cDarkCoreWire : cLightCoreWire, lerpRate)
        ambient.color.lerp(wantDark ? cDarkAmbient : cLightAmbient, lerpRate)
        ambient.intensity = THREE.MathUtils.lerp(ambient.intensity, wantDark ? 1.4 : 2.1, lerpRate)

        nodes.forEach((n, i) => {
          const m = n.material as THREE.MeshBasicMaterial
          const isPeak = i === nodes.length - 1
          m.color.lerp(
            wantDark
              ? isPeak
                ? cDarkPulse
                : cDarkMint
              : isPeak
              ? cLightPulse
              : cLightEmerald,
            lerpRate
          )
        })
        halos.forEach((h) => {
          const m = h.material as THREE.MeshBasicMaterial
          m.color.lerp(wantDark ? cDarkMint : cLightEmerald, lerpRate)
        })

        if (Math.abs(targetDark - isDarkFloat) <= 0.002) {
          themeSettled = true
        }
      }

      // Inertial scroll movie physics
      smoothScroll += (targetScroll - smoothScroll) * 0.062
      const velocity = (smoothScroll - prevSmooth) * 42
      prevSmooth = smoothScroll

      smoothMouseX += (mouseX - smoothMouseX) * 0.045
      smoothMouseY += (mouseY - smoothMouseY) * 0.045

      terrainUniforms.uTime.value = time
      terrainUniforms.uScroll.value = smoothScroll
      terrainUniforms.uVelocity.value = velocity
      starUniforms.uTime.value = time

      // Subtle cinematic lens breathing on rapid scroll
      const nextFov = 46 + Math.min(Math.abs(velocity) * 2.5, 7.2)
      if (Math.abs(camera.fov - nextFov) > 0.02) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, nextFov, 0.085)
        camera.updateProjectionMatrix()
      }

      cameraPath.getPointAt(smoothScroll, camPos)
      lookPath.getPointAt(smoothScroll, lookTarget)

      camera.position.set(
        camPos.x + smoothMouseX * 1.5,
        camPos.y - smoothMouseY * 0.8,
        camPos.z
      )
      camera.lookAt(
        lookTarget.x + smoothMouseX * 0.35,
        lookTarget.y - smoothMouseY * 0.25,
        lookTarget.z
      )

      // Traveling light pulses along trajectory spline
      pulses.forEach((p, idx) => {
        const t = (((time * 0.115 + idx * 0.25 + smoothScroll * 0.65) % 1) + 1) % 1
        p.position.copy(growthCurve.getPointAt(t))
        p.scale.setScalar(0.82 + Math.sin(time * 4.2 + idx) * 0.26)
      })

      halos.forEach((halo, idx) => {
        halo.lookAt(camera.position)
        halo.scale.setScalar(1 + Math.sin(time * 2.1 + idx * 0.9) * 0.14)
      })

      ring1.rotation.z = time * 0.24 + smoothScroll * 2.4
      ring2.rotation.z = -time * 0.17 - smoothScroll * 1.8
      ring3.rotation.z = time * 0.09
      core.rotation.y = time * 0.36 + smoothScroll * 3.3
      core.rotation.x = Math.sin(time * 0.25) * 0.36
      worldGroup.rotation.y = smoothMouseX * 0.032
      keyLight.intensity = 38 + smoothScroll * 24 + Math.sin(time * 1.6) * 5

      if (onProgress && Math.abs(smoothScroll - lastReported) > 0.002) {
        lastReported = smoothScroll
        onProgress(smoothScroll)
      }

      renderer.render(scene, camera)
    }

    const animate = () => {
      if (!pageVisible) {
        rafId = 0
        return
      }
      renderFrame(clock.getElapsedTime(), false)
      rafId = requestAnimationFrame(animate)
    }

    if (reduceMotion) {
      renderFrame(0, true)
    } else {
      animate()
    }

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', updateScrollTarget)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVisibility)
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost)

      terrainGeo.dispose()
      terrainMat.dispose()
      gridPlaneGeo.dispose()
      gridWireMat.dispose()
      tubeGeo.dispose()
      tubeMat.dispose()
      pulseGeo.dispose()
      pulseMat.dispose()
      nodeGeo.dispose()
      haloGeo.dispose()
      monolithMat.dispose()
      edgeMat.dispose()
      monoliths.forEach((m) => m.geometry.dispose())
      coreGeo.dispose()
      coreMat.dispose()
      coreWireMat.dispose()
      starGeo.dispose()
      starMat.dispose()
      renderer.dispose()
    }
  }, [milestoneCount, onProgress])

  return (
    <div
      className={`cinema-backdrop ${theme === 'light' ? 'is-light' : 'is-dark'} ${
        webglFailed ? 'cinema-fallback' : ''
      }`}
      aria-hidden="true"
    >
      <div ref={containerRef} className="cinema-canvas" />
      <div className="cinema-vignette" />
      <div className="cinema-grid-overlay" />
    </div>
  )
}

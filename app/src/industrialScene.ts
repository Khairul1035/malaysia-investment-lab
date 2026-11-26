import {
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  Color,
  ConeGeometry,
  DirectionalLight,
  Fog,
  GridHelper,
  HemisphereLight,
  Line,
  LineBasicMaterial,
  Mesh,
  MeshStandardMaterial,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  Raycaster,
  Scene,
  SRGBColorSpace,
  Sprite,
  SpriteMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
  CylinderGeometry,
} from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

type SceneHotspot = {
  id: string
  title: string
  position: [number, number, number]
  footprint: [number, number, number]
}

export function createIndustrialScene(
  canvas: HTMLCanvasElement,
  hotspots: SceneHotspot[],
  selectHotspot: (id: string) => void,
  selectedHotspot: string,
) {
  const scene = new Scene()
  scene.background = new Color('#f8fafc')
  scene.fog = new Fog('#f8fafc', 24, 42)

  const camera = new PerspectiveCamera(38, 1, 0.1, 60)
  const initialCameraPosition = new Vector3(8, 8, 10)
  const initialTarget = new Vector3(0, 0.35, 0)
  camera.position.copy(initialCameraPosition)
  camera.lookAt(initialTarget)

  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'low-power',
  })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
  renderer.setSize(canvas.clientWidth || 640, canvas.clientHeight || 330, false)
  renderer.outputColorSpace = SRGBColorSpace
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFSoftShadowMap

  scene.add(new HemisphereLight('#ffffff', '#b8c5cc', 1.8))
  const keyLight = new DirectionalLight('#ffffff', 2)
  keyLight.position.set(-5, 9, 7)
  keyLight.castShadow = true
  keyLight.shadow.mapSize.set(1024, 1024)
  keyLight.shadow.camera.left = -9
  keyLight.shadow.camera.right = 9
  keyLight.shadow.camera.top = 9
  keyLight.shadow.camera.bottom = -9
  keyLight.shadow.bias = -0.0004
  scene.add(keyLight)
  const fillLight = new DirectionalLight('#d9e8f4', 0.7)
  fillLight.position.set(6, 5, -5)
  scene.add(fillLight)

  const controls = new OrbitControls(camera, renderer.domElement)
  controls.target.copy(initialTarget)
  controls.enableDamping = true
  controls.dampingFactor = 0.08
  controls.enablePan = true
  controls.screenSpacePanning = true
  controls.minDistance = 6
  controls.maxDistance = 22
  controls.minPolarAngle = 0.18
  controls.maxPolarAngle = Math.PI * 0.48
  controls.rotateSpeed = 0.7
  controls.zoomSpeed = 0.8
  controls.panSpeed = 0.65
  controls.mouseButtons.LEFT = 0
  controls.mouseButtons.MIDDLE = 1
  controls.mouseButtons.RIGHT = 2
  controls.touches.ONE = 0
  controls.touches.TWO = 2
  controls.saveState()

  const panBounds = {
    minX: -3.5,
    maxX: 3.5,
    minY: -0.5,
    maxY: 1.8,
    minZ: -2.5,
    maxZ: 2.5,
  }
  const clampPanTarget = () => {
    const target = controls.target
    const previous = target.clone()
    target.x = Math.max(panBounds.minX, Math.min(panBounds.maxX, target.x))
    target.y = Math.max(panBounds.minY, Math.min(panBounds.maxY, target.y))
    target.z = Math.max(panBounds.minZ, Math.min(panBounds.maxZ, target.z))
    const delta = target.clone().sub(previous)
    if (delta.lengthSq() > 0) camera.position.add(delta)
  }

  const ground = new Mesh(
    new PlaneGeometry(14, 10),
    new MeshStandardMaterial({ color: '#edf2f5', roughness: 1 }),
  )
  ground.rotation.x = -Math.PI / 2
  ground.position.y = -0.03
  ground.receiveShadow = true
  scene.add(ground)

  const grid = new GridHelper(14, 14, '#cbd5e1', '#dce4ea')
  grid.position.y = -0.01
  scene.add(grid)

  const materials = {
    road: new MeshStandardMaterial({ color: '#667786', roughness: 0.95 }),
    marking: new MeshStandardMaterial({ color: '#f8fafc', roughness: 1 }),
    concrete: new MeshStandardMaterial({ color: '#dce4e9', roughness: 0.9 }),
    roof: new MeshStandardMaterial({ color: '#e8eef2', roughness: 0.82 }),
    glass: new MeshStandardMaterial({ color: '#63a6b0', roughness: 0.35, metalness: 0.12 }),
    teal: new MeshStandardMaterial({ color: '#087e83', roughness: 0.72 }),
    green: new MeshStandardMaterial({ color: '#6f9c79', roughness: 1 }),
    trunk: new MeshStandardMaterial({ color: '#826b50', roughness: 1 }),
    truck: new MeshStandardMaterial({ color: '#c19a56', roughness: 0.7 }),
    wheels: new MeshStandardMaterial({ color: '#344454', roughness: 1 }),
    containerBlue: new MeshStandardMaterial({ color: '#58758e', roughness: 0.84 }),
    containerGreen: new MeshStandardMaterial({ color: '#71958c', roughness: 0.84 }),
    containerGold: new MeshStandardMaterial({ color: '#c19a56', roughness: 0.84 }),
  }
  const box = (position: [number, number, number], size: [number, number, number], material: MeshStandardMaterial) => {
    const mesh = new Mesh(new BoxGeometry(...size), material)
    mesh.position.set(...position)
    mesh.castShadow = true
    mesh.receiveShadow = true
    scene.add(mesh)
    return mesh
  }
  const cylinder = (
    position: [number, number, number],
    radiusTop: number,
    radiusBottom: number,
    height: number,
    material: MeshStandardMaterial,
  ) => {
    const mesh = new Mesh(new CylinderGeometry(radiusTop, radiusBottom, height, 10), material)
    mesh.position.set(...position)
    mesh.castShadow = true
    scene.add(mesh)
    return mesh
  }
  const addTree = (x: number, z: number) => {
    cylinder([x, 0.18, z], 0.045, 0.055, 0.36, materials.trunk)
    const canopy = new Mesh(new ConeGeometry(0.25, 0.52, 7), materials.green)
    canopy.position.set(x, 0.57, z)
    canopy.castShadow = true
    scene.add(canopy)
  }
  const addRoad = (x: number, z: number, width: number, length: number, rotation = 0) => {
    const road = box([x, 0.015, z], [width, 0.035, length], materials.road)
    road.rotation.y = rotation
    return road
  }

  addRoad(0, -4.15, 0.62, 12.6, Math.PI / 2)
  addRoad(0, 4.1, 0.62, 12.6, Math.PI / 2)
  addRoad(-5.65, 0, 0.62, 8.6)
  addRoad(5.65, 0, 0.62, 8.6)
  for (const z of [-4.15, 4.1]) {
    for (let x = -4.8; x <= 4.8; x += 0.8) {
      box([x, 0.04, z], [0.38, 0.012, 0.035], materials.marking)
    }
  }
  for (const x of [-5.65, 5.65]) {
    for (let z = -3.2; z <= 3.2; z += 0.8) {
      box([x, 0.04, z], [0.035, 0.012, 0.38], materials.marking)
    }
  }

  const nodes = new Map<string, Mesh<BoxGeometry, MeshStandardMaterial>>()
  const labels = new Map<string, Sprite>()
  const sharedGeometry = new BoxGeometry(1, 1, 1)

  const createLabel = (title: string) => {
    const labelCanvas = document.createElement('canvas')
    labelCanvas.width = 320
    labelCanvas.height = 72
    const context = labelCanvas.getContext('2d')
    if (!context) return null
    context.fillStyle = 'rgba(255, 255, 255, 0.94)'
    context.strokeStyle = '#cbd5e1'
    context.lineWidth = 2
    context.beginPath()
    context.roundRect(2, 2, 316, 68, 10)
    context.fill()
    context.stroke()
    context.fillStyle = '#142d4e'
    context.font = '600 27px Arial, sans-serif'
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    context.fillText(title, 160, 36, 290)
    const texture = new CanvasTexture(labelCanvas)
    texture.colorSpace = SRGBColorSpace
    const label = new Sprite(new SpriteMaterial({
      map: texture,
      transparent: true,
      depthWrite: false,
      sizeAttenuation: true,
    }))
    label.scale.set(1.7, 0.39, 1)
    return label
  }

  for (const hotspot of hotspots) {
    const material = new MeshStandardMaterial({
      color: hotspot.id === selectedHotspot ? '#087e83' : '#385776',
      emissive: hotspot.id === selectedHotspot ? '#07585c' : '#000000',
      emissiveIntensity: hotspot.id === selectedHotspot ? 0.2 : 0,
      roughness: 0.72,
      metalness: 0.02,
    })
    const building = new Mesh(sharedGeometry, material)
    building.position.set(...hotspot.position)
    building.scale.set(...hotspot.footprint)
    building.castShadow = true
    building.receiveShadow = true
    building.userData.hotspotId = hotspot.id
    scene.add(building)
    nodes.set(hotspot.id, building)

    const roof = new Mesh(
      new BoxGeometry(hotspot.footprint[0] * 1.04, 0.08, hotspot.footprint[2] * 1.04),
      new MeshStandardMaterial({ color: '#d9e3ea', roughness: 0.8 }),
    )
    roof.position.set(hotspot.position[0], hotspot.position[1] + hotspot.footprint[1] / 2 + 0.04, hotspot.position[2])
    roof.castShadow = true
    roof.receiveShadow = true
    scene.add(roof)

    if (hotspot.id === 'fabrication') {
      box([-3.05, 1.24, -0.55], [0.3, 0.38, 0.42], materials.roof)
      box([-2.55, 1.24, -0.55], [0.3, 0.38, 0.42], materials.roof)
      box([-2.05, 1.24, -0.55], [0.3, 0.38, 0.42], materials.roof)
      cylinder([-1.65, 1.18, -1.12], 0.12, 0.15, 0.62, materials.concrete)
      cylinder([-1.65, 1.52, -1.12], 0.17, 0.12, 0.08, materials.teal)
      for (let index = 0; index < 4; index += 1) {
        box([-3.15 + index * 0.48, 0.47, 0.53], [0.29, 0.42, 0.07], materials.glass)
      }
    } else if (hotspot.id === 'testing-packaging') {
      for (let index = 0; index < 4; index += 1) {
        box([0.6 + index * 0.4, 0.48, -0.55], [0.26, 0.3, 0.06], materials.glass)
      }
      box([1.25, 0.88, -2.04], [1.3, 0.09, 0.28], materials.teal)
      box([0.66, 0.75, -1.32], [0.18, 0.52, 0.18], materials.concrete)
    } else if (hotspot.id === 'logistics') {
      for (let index = 0; index < 3; index += 1) {
        box([2.68 + index * 0.37, 0.58, 1.55], [0.3, 0.42, 0.42], materials.concrete)
      }
      box([3.95, 0.26, 0.95], [0.62, 0.52, 0.78], materials.containerBlue)
      box([4.62, 0.26, 0.95], [0.62, 0.52, 0.78], materials.containerGreen)
      box([4.28, 0.78, 0.95], [0.62, 0.52, 0.78], materials.containerGold)
    } else if (hotspot.id === 'workforce') {
      for (let index = 0; index < 3; index += 1) {
        box([-1.87 + index * 0.42, 0.55, 2.68], [0.27, 0.32, 0.06], materials.glass)
      }
      box([-0.95, 0.62, 2.1], [0.12, 0.84, 0.12], materials.teal)
    } else if (hotspot.id === 'suppliers') {
      box([0.25, 0.3, 2.3], [0.62, 0.5, 0.66], materials.concrete)
      box([2.0, 0.3, 2.3], [0.62, 0.5, 0.66], materials.roof)
      box([0.25, 0.57, 2.3], [0.66, 0.06, 0.7], materials.teal)
      box([2.0, 0.57, 2.3], [0.66, 0.06, 0.7], materials.containerGold)
    }

    const label = createLabel(hotspot.title)
    if (label) {
      label.position.set(
        hotspot.position[0],
        hotspot.position[1] + hotspot.footprint[1] / 2 + 0.38,
        hotspot.position[2],
      )
      scene.add(label)
      labels.set(hotspot.id, label)
    }
  }

  for (const [x, z] of [
    [-4.85, -3.2], [-4.85, 0], [-4.85, 3.2],
    [4.85, -3.2], [4.85, 3.2],
    [-3.9, 3.25], [-2.9, 3.25], [2.8, 3.25], [3.8, 3.25],
  ] as const) {
    addTree(x, z)
  }

  const addTruck = (x: number, z: number, rotation: number, color: MeshStandardMaterial) => {
    const vehicle = new Mesh(new BoxGeometry(0.7, 0.28, 0.36), color)
    vehicle.position.set(x, 0.22, z)
    vehicle.rotation.y = rotation
    vehicle.castShadow = true
    scene.add(vehicle)
    const cab = new Mesh(new BoxGeometry(0.25, 0.25, 0.34), materials.roof)
    cab.position.set(x + (rotation === 0 ? 0.2 : 0), 0.43, z + (rotation === 0 ? 0 : 0.2))
    cab.rotation.y = rotation
    scene.add(cab)
    for (const offset of [-0.22, 0.22]) {
      const wheel = new Mesh(new CylinderGeometry(0.09, 0.09, 0.055, 10), materials.wheels)
      wheel.rotation.z = Math.PI / 2
      wheel.position.set(x + offset, 0.12, z + 0.2)
      scene.add(wheel)
      const oppositeWheel = wheel.clone()
      oppositeWheel.position.z = z - 0.2
      scene.add(oppositeWheel)
    }
  }
  addTruck(-5.65, -2.35, Math.PI / 2, materials.truck)
  addTruck(5.65, 2.65, Math.PI / 2, materials.containerGreen)

  const links = [
    [[-1.25, 0.08, -0.4], [0.2, 0.08, -1.1]],
    [[2.2, 0.08, -0.9], [2.75, 0.08, 0.3]],
    [[-1.95, 0.08, 0.1], [-1.45, 0.08, 1.55]],
    [[0.35, 0.08, 1.15], [0.65, 0.08, 1.75]],
  ]
  for (const [start, end] of links) {
    const points = [new Vector3(...start), new Vector3(...end)]
    scene.add(new Line(
      new BufferGeometry().setFromPoints(points),
      new LineBasicMaterial({ color: '#087e83', transparent: true, opacity: 0.58 }),
    ))
  }

  const raycaster = new Raycaster()
  const pointer = new Vector2()
  const activePointers = new Set<number>()
  let clickCandidate: { id: number; x: number; y: number; moved: boolean } | null = null
  const hotspotsById = new Map(hotspots.map((hotspot) => [hotspot.id, hotspot]))
  const selectAtPointer = (clientX: number, clientY: number) => {
    const bounds = canvas.getBoundingClientRect()
    if (!bounds.width || !bounds.height) return
    pointer.x = ((clientX - bounds.left) / bounds.width) * 2 - 1
    pointer.y = -((clientY - bounds.top) / bounds.height) * 2 + 1
    raycaster.setFromCamera(pointer, camera)
    const hit = raycaster.intersectObjects(Array.from(nodes.values()), false)[0]
    const id = hit?.object.userData.hotspotId
    if (typeof id === 'string') {
      setSelected(id)
      selectHotspot(id)
    }
  }
  const updateCursor = (clientX: number, clientY: number) => {
    const bounds = canvas.getBoundingClientRect()
    if (!bounds.width || !bounds.height) return
    pointer.x = ((clientX - bounds.left) / bounds.width) * 2 - 1
    pointer.y = -((clientY - bounds.top) / bounds.height) * 2 + 1
    raycaster.setFromCamera(pointer, camera)
    canvas.style.cursor = raycaster.intersectObjects(Array.from(nodes.values()), false).length > 0
      ? 'pointer'
      : 'grab'
  }
  const setSelected = (id: string) => {
    for (const [nodeId, node] of nodes) {
      node.material.color.set(nodeId === id ? '#087e83' : '#385776')
      node.material.emissive.set(nodeId === id ? '#07585c' : '#000000')
      node.material.emissiveIntensity = nodeId === id ? 0.2 : 0
      node.scale.set(...(hotspotsById.get(nodeId)?.footprint ?? [1, 1, 1]))
    }
    for (const [nodeId, label] of labels) {
      label.material.color.set(nodeId === id ? '#d9f3eb' : '#ffffff')
    }
    renderer.render(scene, camera)
  }
  const onPointerDown = (event: PointerEvent) => {
    if (event.button !== 0 || activePointers.size > 0) {
      clickCandidate = null
    } else {
      clickCandidate = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false }
    }
    activePointers.add(event.pointerId)
    canvas.classList.add('is-interacting')
  }
  const onPointerMove = (event: PointerEvent) => {
    if (clickCandidate?.id === event.pointerId) {
      const deltaX = event.clientX - clickCandidate.x
      const deltaY = event.clientY - clickCandidate.y
      if (deltaX * deltaX + deltaY * deltaY > 36) clickCandidate.moved = true
    } else if (activePointers.size === 0 && event.pointerType === 'mouse') {
      updateCursor(event.clientX, event.clientY)
    }
  }
  const onPointerUp = (event: PointerEvent) => {
    const candidate = clickCandidate
    activePointers.delete(event.pointerId)
    if (candidate?.id === event.pointerId && !candidate.moved) {
      selectAtPointer(event.clientX, event.clientY)
    }
    if (candidate?.id === event.pointerId) clickCandidate = null
    if (activePointers.size === 0) {
      canvas.classList.remove('is-interacting')
      if (event.pointerType === 'mouse') updateCursor(event.clientX, event.clientY)
    }
  }
  const onPointerCancel = (event: PointerEvent) => {
    activePointers.delete(event.pointerId)
    clickCandidate = null
    if (activePointers.size === 0) canvas.classList.remove('is-interacting')
  }
  const onContextMenu = (event: MouseEvent) => event.preventDefault()
  const onControlStart = () => canvas.classList.add('is-interacting')
  const onControlEnd = () => {
    if (activePointers.size === 0) canvas.classList.remove('is-interacting')
  }
  canvas.addEventListener('pointerdown', onPointerDown)
  canvas.addEventListener('pointermove', onPointerMove)
  canvas.addEventListener('pointerup', onPointerUp)
  canvas.addEventListener('pointercancel', onPointerCancel)
  canvas.addEventListener('contextmenu', onContextMenu)
  controls.addEventListener('start', onControlStart)
  controls.addEventListener('end', onControlEnd)

  const resetView = () => {
    controls.reset()
    renderer.render(scene, camera)
  }

  renderer.setAnimationLoop(() => {
    controls.update()
    clampPanTarget()
    renderer.render(scene, camera)
  })

  const resizeObserver = new ResizeObserver(() => {
    const { clientWidth, clientHeight } = canvas
    if (!clientWidth || !clientHeight) return
    camera.aspect = clientWidth / clientHeight
    camera.updateProjectionMatrix()
    renderer.setSize(clientWidth, clientHeight, false)
    renderer.render(scene, camera)
  })
  resizeObserver.observe(canvas)
  renderer.render(scene, camera)

  return {
    setSelected,
    resetView,
    dispose: () => {
      resizeObserver.disconnect()
      renderer.setAnimationLoop(null)
      controls.removeEventListener('start', onControlStart)
      controls.removeEventListener('end', onControlEnd)
      controls.dispose()
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerup', onPointerUp)
      canvas.removeEventListener('pointercancel', onPointerCancel)
      canvas.removeEventListener('contextmenu', onContextMenu)
      scene.traverse((object) => {
        if (object instanceof Mesh || object instanceof Line) {
          object.geometry.dispose()
        }
        if (object instanceof Mesh || object instanceof Line || object instanceof Sprite) {
          const material = object.material
          const materials = Array.isArray(material) ? material : [material]
          for (const item of materials) {
            if ('map' in item && item.map) item.map.dispose()
            item.dispose()
          }
        }
      })
      renderer.dispose()
    },
  }
}

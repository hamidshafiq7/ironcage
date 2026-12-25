/**
 * ============================================================================
 *  IRON CAGE 3D FPS — Main Three.js Engine (game.js)
 *  Built by Hamid
 * ============================================================================
 *  Open-world Free-Fire Iron Cage inspired tactical compound built with
 *  Three.js (r128), procedural textures, 4 animated 3D FPS weapons
 *  (AK47, MP5, Pump-Action Shotgun, Sniper AWM), headshots, sprint/slide,
 *  jump/crouch, ADS/sniper scope, frag grenades, melee knife, medkits,
 *  smart 3D AI bots, mini-radar, and procedural Web Audio SFX.
 * ============================================================================
 */

(function () {
  'use strict';

  const AudioEngine = window.TacticalAudio;
  const Tex = window.IronCageTextures;

  /* --------------------------------------------------------------------------
   * WEAPON DEFINITIONS (Real choosable arsenal)
   * -------------------------------------------------------------------------- */
  const WEAPON_DEFS = [
    {
      id: 'ak47',
      slot: 1,
      name: 'AK47',
      short: 'AK47',
      role: 'Assault Rifle',
      damage: 34,
      headMult: 2.0,
      fireRate: 0.115,
      reloadTime: 1.55,
      magSize: 30,
      reserveStart: 150,
      auto: true,
      pellets: 1,
      hipSpread: 0.018,
      adsSpread: 0.004,
      recoilPitch: 0.019,
      recoilYaw: 0.007,
      adsFov: 56,
      speedMult: 0.98,
      range: 160,
      tracerColor: 0xffd166
    },
    {
      id: 'mp5',
      slot: 2,
      name: 'MP5',
      short: 'MP5',
      role: 'Tactical SMG',
      damage: 21,
      headMult: 1.9,
      fireRate: 0.072,
      reloadTime: 1.25,
      magSize: 32,
      reserveStart: 192,
      auto: true,
      pellets: 1,
      hipSpread: 0.028,
      adsSpread: 0.009,
      recoilPitch: 0.01,
      recoilYaw: 0.006,
      adsFov: 60,
      speedMult: 1.09,
      range: 110,
      tracerColor: 0xffe8a3
    },
    {
      id: 'shotgun',
      slot: 3,
      name: 'PUMP SHOTGUN',
      short: 'SHOTGUN',
      role: 'Pump-Action 12G',
      damage: 19,
      headMult: 1.7,
      fireRate: 0.78,
      reloadTime: 1.85,
      magSize: 6,
      reserveStart: 36,
      auto: false,
      pellets: 8,
      hipSpread: 0.075,
      adsSpread: 0.045,
      recoilPitch: 0.055,
      recoilYaw: 0.018,
      adsFov: 62,
      speedMult: 0.96,
      range: 52,
      tracerColor: 0xffb703
    },
    {
      id: 'awm',
      slot: 4,
      name: 'SNIPER AWM',
      short: 'AWM',
      role: 'Bolt-Action .338',
      damage: 108,
      headMult: 2.2,
      fireRate: 1.22,
      reloadTime: 2.15,
      magSize: 5,
      reserveStart: 30,
      auto: false,
      pellets: 1,
      hipSpread: 0.05,
      adsSpread: 0.0004,
      recoilPitch: 0.075,
      recoilYaw: 0.012,
      adsFov: 20, // deep sniper scope zoom
      speedMult: 0.92,
      range: 240,
      tracerColor: 0xffffff
    }
  ];

  const ARENA_HALF = 45; // 90m × 90m open-world Iron Cage compound
  const PLAYER_RADIUS = 0.55;
  const STAND_EYE = 1.72;
  const CROUCH_EYE = 1.08;
  const SLIDE_EYE = 0.78;
  const GRAVITY = 26.0;
  const BASE_FOV = 74;

  const BOT_SPAWNS = [
    new THREE.Vector3(-34, 0, -34),
    new THREE.Vector3(34, 0, -34),
    new THREE.Vector3(-34, 0, 34),
    new THREE.Vector3(34, 0, 34),
    new THREE.Vector3(0, 0, -36),
    new THREE.Vector3(0, 0, 36),
    new THREE.Vector3(-36, 0, 0),
    new THREE.Vector3(36, 0, 0)
  ];

  /* --------------------------------------------------------------------------
   * 3D PROCEDURAL WEAPON VIEWMODEL BUILDER
   * -------------------------------------------------------------------------- */
  function buildWeaponViewmodel(id) {
    const group = new THREE.Group();
    const darkMetal = new THREE.MeshStandardMaterial({ color: 0x22262b, roughness: 0.35, metalness: 0.8 });
    const lightMetal = new THREE.MeshStandardMaterial({ color: 0x555d66, roughness: 0.3, metalness: 0.85 });
    const wood = new THREE.MeshStandardMaterial({ color: 0x7c4824, roughness: 0.72, metalness: 0.05 });
    const olive = new THREE.MeshStandardMaterial({ color: 0x4b5d3b, roughness: 0.62, metalness: 0.15 });
    const optic = new THREE.MeshStandardMaterial({ color: 0x11151a, roughness: 0.25, metalness: 0.9 });
    const redGlow = new THREE.MeshBasicMaterial({ color: 0xff2a2a });

    const parts = { pump: null, bolt: null, muzzlePos: new THREE.Vector3(0, 0.04, -0.75) };

    const addBox = (w, h, d, mat, x, y, z, rx = 0, ry = 0, rz = 0) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      m.rotation.set(rx, ry, rz);
      group.add(m);
      return m;
    };

    if (id === 'ak47') {
      // Receiver + dust cover
      addBox(0.072, 0.095, 0.36, darkMetal, 0, 0, -0.15);
      addBox(0.066, 0.032, 0.28, lightMetal, 0, 0.058, -0.14);
      // Wooden stock & handguard
      addBox(0.058, 0.095, 0.25, wood, 0, -0.025, 0.15, -0.12);
      addBox(0.068, 0.072, 0.24, wood, 0, -0.004, -0.44);
      // Pistol grip
      addBox(0.048, 0.12, 0.062, wood, 0, -0.095, -0.01, 0.25);
      // Curved banana magazine
      addBox(0.046, 0.2, 0.078, darkMetal, 0, -0.125, -0.22, 0.34);
      // Barrel & gas tube
      addBox(0.028, 0.028, 0.42, lightMetal, 0, 0.02, -0.72);
      addBox(0.024, 0.024, 0.22, darkMetal, 0, 0.055, -0.58);
      // Front sight post
      addBox(0.012, 0.048, 0.018, darkMetal, 0, 0.055, -0.88);
      parts.muzzlePos.set(0, 0.02, -0.95);
    } else if (id === 'mp5') {
      // Compact SMG body
      addBox(0.068, 0.092, 0.34, darkMetal, 0, 0, -0.16);
      // Ribbed polymer handguard
      addBox(0.062, 0.068, 0.18, optic, 0, -0.005, -0.39);
      // Barrel & suppressor tip
      const sup = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.18, 12), lightMetal);
      sup.rotation.x = Math.PI / 2;
      sup.position.set(0, 0.018, -0.56);
      group.add(sup);
      // Curved mag
      addBox(0.036, 0.19, 0.058, darkMetal, 0, -0.12, -0.24, 0.22);
      // Red dot optic
      addBox(0.052, 0.044, 0.085, optic, 0, 0.072, -0.14);
      addBox(0.01, 0.01, 0.01, redGlow, 0, 0.072, -0.16);
      // Grip
      addBox(0.046, 0.11, 0.058, optic, 0, -0.09, -0.02, 0.2);
      parts.muzzlePos.set(0, 0.018, -0.66);
    } else if (id === 'shotgun') {
      // Heavy receiver
      addBox(0.082, 0.105, 0.34, darkMetal, 0, 0, -0.18);
      // Wooden stock
      addBox(0.068, 0.105, 0.26, wood, 0, -0.03, 0.12, -0.1);
      // Upper barrel + lower shell tube
      const brl = new THREE.Mesh(new THREE.CylinderGeometry(0.023, 0.025, 0.62, 12), lightMetal);
      brl.rotation.x = Math.PI / 2;
      brl.position.set(0, 0.032, -0.64);
      group.add(brl);
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.48, 10), darkMetal);
      tube.rotation.x = Math.PI / 2;
      tube.position.set(0, -0.022, -0.56);
      group.add(tube);
      // Animated wooden pump foregrip
      parts.pump = addBox(0.078, 0.072, 0.22, wood, 0, -0.022, -0.54);
      parts.muzzlePos.set(0, 0.032, -0.98);
    } else if (id === 'awm') {
      // Iconic olive-drab AWM chassis
      addBox(0.078, 0.105, 0.68, olive, 0, -0.012, -0.18);
      addBox(0.065, 0.088, 0.22, olive, 0, -0.025, 0.24);
      // Long fluted sniper barrel + muzzle brake
      const brl = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.026, 0.72, 12), darkMetal);
      brl.rotation.x = Math.PI / 2;
      brl.position.set(0, 0.036, -0.84);
      group.add(brl);
      addBox(0.052, 0.044, 0.09, lightMetal, 0, 0.036, -1.2);
      // Heavy top scope
      const sc = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.032, 0.34, 14), optic);
      sc.rotation.x = Math.PI / 2;
      sc.position.set(0, 0.102, -0.2);
      group.add(sc);
      const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.036, 0.09, 14), optic);
      lens.rotation.x = Math.PI / 2;
      lens.position.set(0, 0.102, -0.39);
      group.add(lens);
      // Scope mounts
      addBox(0.036, 0.05, 0.03, darkMetal, 0, 0.064, -0.1);
      addBox(0.036, 0.05, 0.03, darkMetal, 0, 0.064, -0.28);
      // Animated bolt handle
      const boltGroup = new THREE.Group();
      boltGroup.position.set(0.04, 0.035, -0.05);
      const knob = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.018, 0.018), lightMetal);
      knob.position.set(0.03, 0, 0);
      boltGroup.add(knob);
      group.add(boltGroup);
      parts.bolt = boltGroup;
      // Box magazine
      addBox(0.052, 0.09, 0.11, darkMetal, 0, -0.085, -0.22);
      parts.muzzlePos.set(0, 0.036, -1.26);
    }

    // Muzzle flash star attached at barrel tip
    const flashMat = new THREE.MeshBasicMaterial({
      color: 0xffd166,
      transparent: true,
      opacity: 0,
      depthWrite: false
    });
    const flash = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), flashMat);
    flash.position.copy(parts.muzzlePos);
    group.add(flash);
    parts.flash = flash;

    return { group, parts };
  }

  /** Build tactical knife viewmodel for quick melee [V] */
  function buildKnifeViewmodel() {
    const g = new THREE.Group();
    const bladeMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.92, roughness: 0.18 });
    const gripMat = new THREE.MeshStandardMaterial({ color: 0x1e242b, roughness: 0.75 });
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.04, 0.15), gripMat);
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.025, 0.02), gripMat);
    guard.position.z = -0.08;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.042, 0.25), bladeMat);
    blade.position.set(0, 0.005, -0.21);
    g.add(grip, guard, blade);
    g.position.set(0.32, -0.24, -0.42);
    g.visible = false;
    return g;
  }

  /* --------------------------------------------------------------------------
   * MAIN 3D FPS ENGINE
   * -------------------------------------------------------------------------- */
  class IronCageGame {
    constructor() {
      this.canvas = document.getElementById('gameCanvas');
      this.radarCanvas = document.getElementById('radarCanvas');
      this.radarCtx = this.radarCanvas.getContext('2d');
      this.audio = new AudioEngine();

      // Three.js core
      this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.08;

      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(0x8ea9c4);
      this.scene.fog = new THREE.FogExp2(0xc4b7a6, 0.0092);

      this.camera = new THREE.PerspectiveCamera(BASE_FOV, window.innerWidth / window.innerHeight, 0.08, 420);
      this.scene.add(this.camera);

      // Viewmodel container mounted to camera
      this.vmRoot = new THREE.Group();
      this.camera.add(this.vmRoot);
      this.viewmodels = {};
      WEAPON_DEFS.forEach((w) => {
        const built = buildWeaponViewmodel(w.id);
        built.group.visible = false;
        this.vmRoot.add(built.group);
        this.viewmodels[w.id] = built;
      });
      this.knifeVM = buildKnifeViewmodel();
      this.vmRoot.add(this.knifeVM);

      // World geometry & collision lists
      this.colliders = [];   // solid AABBs {minX, maxX, minY, maxY, minZ, maxZ}
      this.ramps = [];       // walkable slopes {minX, maxX, minZ, maxZ, axis, dir, lowY, highY}
      this.rayTargets = [];  // meshes hit by bullets

      // Build map + lighting
      this._setupLighting();
      this._buildIronCageMap();

      // Runtime state
      this.state = 'menu'; // 'menu' | 'playing' | 'paused' | 'ended'
      this.matchMode = 'ffa'; // 'ffa' | 'survival'
      this.selectedStartSlot = 1;
      this.sensitivity = 0.0022;
      this.pointerLocked = false;
      this.isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;

      // Player state
      this.player = {
        pos: new THREE.Vector3(0, 0, 26),
        vel: new THREE.Vector3(),
        yaw: 0,
        pitch: 0,
        eyeHeight: STAND_EYE,
        onGround: true,
        coyote: 0,
        hp: 100,
        maxHp: 100,
        armor: 50,
        maxArmor: 50,
        medkits: 3,
        grenades: 3,
        healing: false,
        healTimer: 0,
        sliding: false,
        slideTimer: 0,
        slideCd: 0,
        slideDir: new THREE.Vector3(),
        bobTime: 0,
        stepAccum: 0,
        recoilPitch: 0,
        recoilYaw: 0,
        shake: 0,
        kills: 0,
        deaths: 0,
        headshots: 0,
        shotsFired: 0,
        shotsHit: 0,
        streak: 0,
        wave: 1
      };

      // Weapon runtime states
      this.weapons = {};
      this.activeSlot = 1;
      this.prevSlot = 2;
      this.fireCd = 0;
      this.reloading = false;
      this.reloadTimer = 0;
      this.ads = false;
      this.knifeTimer = 0;
      this.flashTimer = 0;
      this.pumpAnim = 0;
      this.boltAnim = 0;
      this.switchAnim = 0;

      // Entities & FX pools
      this.bots = [];
      this.grenades = [];
      this.tracers = [];
      this.particles = [];
      this.killfeed = [];

      // Input state
      this.keys = Object.create(null);
      this.firing = false;
      this.draggingLook = false;
      this.lastDragX = 0;
      this.lastDragY = 0;
      this.touchMove = { x: 0, y: 0 };

      // Timers
      this.clock = new THREE.Clock();
      this.menuAngle = 0;
      this.hitmarkerTimer = 0;
      this.bannerTimer = 0;
      this.dmgFlash = 0;
      this.hudAccum = 0;

      this._cacheDOM();
      this._resetWeapons();
      this._spawnInitialBots();
      this._bindEvents();
      this._handleResize();

      this._animate();
    }

    _cacheDOM() {
      this.elMenu = document.getElementById('menuOverlay');
      this.elPause = document.getElementById('pauseOverlay');
      this.elEnd = document.getElementById('endOverlay');
      this.elHud = document.getElementById('hud');
      this.elScope = document.getElementById('scopeOverlay');
      this.elCrosshair = document.getElementById('crosshairWrap');
      this.elHitmarker = document.getElementById('hitmarker');
      this.elDmgVignette = document.getElementById('damageVignette');
      this.elLockHint = document.getElementById('lockHint');
      this.elTouch = document.getElementById('touchControls');

      this.elKills = document.getElementById('hudKills');
      this.elTarget = document.getElementById('hudTarget');
      this.elHS = document.getElementById('hudHS');
      this.elAlive = document.getElementById('hudAlive');
      this.elKillBanner = document.getElementById('killBanner');
      this.elKillfeed = document.getElementById('killfeed');

      this.elHpBar = document.getElementById('hpBar');
      this.elHpNum = document.getElementById('hpNum');
      this.elArmorBar = document.getElementById('armorBar');
      this.elArmorNum = document.getElementById('armorNum');
      this.elMedCount = document.getElementById('medCount');
      this.elGrenCount = document.getElementById('grenCount');
      this.elHealWrap = document.getElementById('healBarWrap');
      this.elHealProg = document.getElementById('healProgress');

      this.elWpnName = document.getElementById('weaponNameHud');
      this.elAmmoCur = document.getElementById('ammoCur');
      this.elAmmoRes = document.getElementById('ammoRes');
      this.elReloadTag = document.getElementById('reloadTag');
      this.elSlotStrip = document.getElementById('slotStrip');

      this.elMuteBtn = document.getElementById('muteBtn');
      this.elPauseBtn = document.getElementById('pauseBtn');
      this.elSensSlider = document.getElementById('sensSlider');
      this.elSensVal = document.getElementById('sensVal');

      this.elEndTitle = document.getElementById('endTitle');
      this.elEndStats = document.getElementById('endStats');
    }

    /* ------------------------------------------------------------------------
     * LIGHTING & GOLDEN-HOUR ATMOSPHERE
     * ------------------------------------------------------------------------ */
    _setupLighting() {
      const hemi = new THREE.HemisphereLight(0xffedd5, 0x4b5563, 0.85);
      this.scene.add(hemi);

      const sun = new THREE.DirectionalLight(0xffe0b2, 1.35);
      sun.position.set(42, 62, 28);
      sun.castShadow = true;
      sun.shadow.mapSize.width = 2048;
      sun.shadow.mapSize.height = 2048;
      sun.shadow.camera.near = 10;
      sun.shadow.camera.far = 160;
      const d = 58;
      sun.shadow.camera.left = -d;
      sun.shadow.camera.right = d;
      sun.shadow.camera.top = d;
      sun.shadow.camera.bottom = -d;
      sun.shadow.bias = -0.0005;
      this.scene.add(sun);

      // Subtle cool rim fill
      const rim = new THREE.DirectionalLight(0x93c5fd, 0.35);
      rim.position.set(-40, 28, -32);
      this.scene.add(rim);

      // Warm sunset sky dome
      const skyCanvas = document.createElement('canvas');
      skyCanvas.width = 16;
      skyCanvas.height = 256;
      const sctx = skyCanvas.getContext('2d');
      const g = sctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0.0, '#1e3a5f');
      g.addColorStop(0.42, '#5c85ab');
      g.addColorStop(0.7, '#d9b48f');
      g.addColorStop(0.86, '#e58e52');
      g.addColorStop(1.0, '#5a4e42');
      sctx.fillStyle = g;
      sctx.fillRect(0, 0, 16, 256);
      const skyTex = new THREE.CanvasTexture(skyCanvas);
      const sky = new THREE.Mesh(
        new THREE.SphereGeometry(260, 20, 12),
        new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false })
      );
      this.scene.add(sky);
    }

    /* ------------------------------------------------------------------------
     * IRON CAGE OPEN-WORLD ARENA CONSTRUCTION
     * ------------------------------------------------------------------------ */
    _addSolidBox(w, h, d, x, yBottom, z, mat) {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      mesh.position.set(x, yBottom + h * 0.5, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      this.scene.add(mesh);
      this.rayTargets.push(mesh);
      this.colliders.push({
        minX: x - w * 0.5,
        maxX: x + w * 0.5,
        minY: yBottom,
        maxY: yBottom + h,
        minZ: z - d * 0.5,
        maxZ: z + d * 0.5
      });
      return mesh;
    }

    /** Add a walkable steel ramp along X or Z axis */
    _addRamp(w, d, x, z, lowY, highY, axis, dir, mat) {
      const len = axis === 'z' ? d : w;
      const rise = highY - lowY;
      const slopeLen = Math.hypot(len, rise);
      const angle = Math.atan2(rise, len);

      const thick = 0.25;
      const geo = axis === 'z'
        ? new THREE.BoxGeometry(w, thick, slopeLen)
        : new THREE.BoxGeometry(slopeLen, thick, d);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, (lowY + highY) * 0.5 - thick * 0.4, z);
      if (axis === 'z') mesh.rotation.x = dir > 0 ? -angle : angle;
      else mesh.rotation.z = dir > 0 ? angle : -angle;
      mesh.receiveShadow = true;
      mesh.castShadow = true;
      this.scene.add(mesh);
      this.rayTargets.push(mesh);

      this.ramps.push({
        minX: x - w * 0.5,
        maxX: x + w * 0.5,
        minZ: z - d * 0.5,
        maxZ: z + d * 0.5,
        axis, dir, lowY, highY
      });
    }

    _buildIronCageMap() {
      // Concrete compound ground
      const groundMat = new THREE.MeshStandardMaterial({
        map: Tex.createConcreteTexture(22, 22),
        roughness: 0.92,
        metalness: 0.04
      });
      const ground = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), groundMat);
      ground.rotation.x = -Math.PI / 2;
      ground.receiveShadow = true;
      this.scene.add(ground);
      this.rayTargets.push(ground);

      // Container materials
      const matRed = new THREE.MeshStandardMaterial({ map: Tex.createContainerTexture('#8c3528', '#541d15', '#d9a441', 'IC-402'), roughness: 0.65, metalness: 0.35 });
      const matTeal = new THREE.MeshStandardMaterial({ map: Tex.createContainerTexture('#265e6b', '#143840', '#f0f4f8', 'CG-118'), roughness: 0.6, metalness: 0.38 });
      const matOlive = new THREE.MeshStandardMaterial({ map: Tex.createContainerTexture('#4f5d3e', '#2e3823', '#e09f3e', 'OPS-09'), roughness: 0.72, metalness: 0.25 });
      const matYellow = new THREE.MeshStandardMaterial({ map: Tex.createContainerTexture('#b58222', '#6b4a0d', '#1c1e21', 'HAZ-77'), roughness: 0.58, metalness: 0.32 });
      const matSteel = new THREE.MeshStandardMaterial({ color: 0x3b444f, roughness: 0.48, metalness: 0.75 });
      const matGrate = new THREE.MeshStandardMaterial({ map: Tex.createSteelGrateTexture(4, 2), roughness: 0.55, metalness: 0.65 });
      const matCrate = new THREE.MeshStandardMaterial({ map: Tex.createCrateTexture(), roughness: 0.85 });
      const matJersey = new THREE.MeshStandardMaterial({ color: 0x9c9991, roughness: 0.95 });
      const matBarrel = new THREE.MeshStandardMaterial({ color: 0xaa2e25, roughness: 0.48, metalness: 0.5 });

      // Iconic Chain-Link Iron Cage Perimeter Walls
      const fenceTex = Tex.createChainLinkTexture(22, 3);
      const fenceMat = new THREE.MeshBasicMaterial({
        map: fenceTex,
        transparent: true,
        side: THREE.DoubleSide,
        alphaTest: 0.15
      });
      const wallH = 9.0;
      const sides = [
        { x: 0, z: -ARENA_HALF, ry: 0, w: ARENA_HALF * 2 },
        { x: 0, z: ARENA_HALF, ry: Math.PI, w: ARENA_HALF * 2 },
        { x: -ARENA_HALF, z: 0, ry: Math.PI / 2, w: ARENA_HALF * 2 },
        { x: ARENA_HALF, z: 0, ry: -Math.PI / 2, w: ARENA_HALF * 2 }
      ];
      sides.forEach((s) => {
        const fence = new THREE.Mesh(new THREE.PlaneGeometry(s.w, wallH), fenceMat);
        fence.position.set(s.x, wallH * 0.5, s.z);
        fence.rotation.y = s.ry;
        this.scene.add(fence);
      });

      // Invisible solid perimeter colliders
      const t = 2;
      this.colliders.push(
        { minX: -ARENA_HALF - t, maxX: ARENA_HALF + t, minY: 0, maxY: 16, minZ: -ARENA_HALF - t, maxZ: -ARENA_HALF },
        { minX: -ARENA_HALF - t, maxX: ARENA_HALF + t, minY: 0, maxY: 16, minZ: ARENA_HALF, maxZ: ARENA_HALF + t },
        { minX: -ARENA_HALF - t, maxX: -ARENA_HALF, minY: 0, maxY: 16, minZ: -ARENA_HALF, maxZ: ARENA_HALF },
        { minX: ARENA_HALF, maxX: ARENA_HALF + t, minY: 0, maxY: 16, minZ: -ARENA_HALF, maxZ: ARENA_HALF }
      );

      // Steel cage support I-beam pillars along perimeter
      for (let i = -ARENA_HALF; i <= ARENA_HALF; i += 15) {
        this._addSolidBox(0.75, wallH + 0.5, 0.75, i, 0, -ARENA_HALF, matSteel);
        this._addSolidBox(0.75, wallH + 0.5, 0.75, i, 0, ARENA_HALF, matSteel);
        if (Math.abs(i) !== ARENA_HALF) {
          this._addSolidBox(0.75, wallH + 0.5, 0.75, -ARENA_HALF, 0, i, matSteel);
          this._addSolidBox(0.75, wallH + 0.5, 0.75, ARENA_HALF, 0, i, matSteel);
        }
      }

      // ===== CENTRAL "IRON CAGE" STACKED CONTAINER YARD =====
      // Center raised fighting platform (accessible via 2 ramps)
      this._addSolidBox(14, 2.8, 10, 0, 0, 0, matGrate);
      this._addRamp(4.2, 8.2, -9.1, 0, 0, 2.8, 'x', 1, matGrate);
      this._addRamp(4.2, 8.2, 9.1, 0, 0, 2.8, 'x', -1, matGrate);
      // Center cover crates on top of cage deck
      this._addSolidBox(2.2, 1.3, 1.4, -3.5, 2.8, -2.5, matCrate);
      this._addSolidBox(2.2, 1.3, 1.4, 3.5, 2.8, 2.5, matCrate);

      // Tall overhead steel cage arch framing center
      this._addSolidBox(0.9, 10.5, 0.9, -7, 0, -5, matSteel);
      this._addSolidBox(0.9, 10.5, 0.9, 7, 0, -5, matSteel);
      this._addSolidBox(0.9, 10.5, 0.9, -7, 0, 5, matSteel);
      this._addSolidBox(0.9, 10.5, 0.9, 7, 0, 5, matSteel);
      this._addSolidBox(15, 0.8, 0.8, 0, 10.1, -5, matSteel);
      this._addSolidBox(15, 0.8, 0.8, 0, 10.1, 5, matSteel);
      this._addSolidBox(0.8, 0.8, 11, -7, 10.1, 0, matSteel);
      this._addSolidBox(0.8, 0.8, 11, 7, 10.1, 0, matSteel);

      // ===== SYMMETRIC SHIPPING CONTAINERS (2-STORY STACKS) =====
      // NW Cluster
      this._addSolidBox(11, 3.2, 3.6, -20, 0, -18, matRed);
      this._addSolidBox(11, 3.2, 3.6, -20, 3.2, -18, matYellow);
      this._addSolidBox(3.6, 3.2, 10, -29, 0, -12, matTeal);

      // NE Cluster
      this._addSolidBox(11, 3.2, 3.6, 20, 0, -18, matTeal);
      this._addSolidBox(11, 3.2, 3.6, 20, 3.2, -18, matOlive);
      this._addSolidBox(3.6, 3.2, 10, 29, 0, -12, matRed);

      // SW Cluster
      this._addSolidBox(11, 3.2, 3.6, -20, 0, 18, matOlive);
      this._addSolidBox(11, 3.2, 3.6, -20, 3.2, 18, matRed);
      this._addSolidBox(3.6, 3.2, 10, -29, 0, 12, matYellow);

      // SE Cluster
      this._addSolidBox(11, 3.2, 3.6, 20, 0, 18, matYellow);
      this._addSolidBox(11, 3.2, 3.6, 20, 3.2, 18, matTeal);
      this._addSolidBox(3.6, 3.2, 10, 29, 0, 12, matOlive);

      // Mid-lane tactical containers
      this._addSolidBox(3.8, 3.1, 8.5, -15, 0, 0, matRed);
      this._addSolidBox(3.8, 3.1, 8.5, 15, 0, 0, matTeal);

      // Sniper Watchtowers (North & South elevated decks with walkable ramps)
      [
        { z: -31, dir: 1 },
        { z: 31, dir: -1 }
      ].forEach((tw) => {
        this._addSolidBox(10, 4.0, 5.5, 0, 0, tw.z, matGrate);
        this._addRamp(3.4, 8.5, 0, tw.z + tw.dir * 7.0, 0, 4.0, 'z', -tw.dir, matGrate);
        this._addSolidBox(10, 1.0, 0.4, 0, 4.0, tw.z - tw.dir * 2.55, matSteel);
      });

      // Jersey concrete barriers & cover crates scattered naturally
      const coverList = [
        [3.6, 1.25, 0.9, -6, 0, 14, matJersey],
        [3.6, 1.25, 0.9, 6, 0, 14, matJersey],
        [3.6, 1.25, 0.9, -6, 0, -14, matJersey],
        [3.6, 1.25, 0.9, 6, 0, -14, matJersey],
        [1.8, 1.8, 1.8, -22, 0, 0, matCrate],
        [1.8, 1.8, 1.8, 22, 0, 0, matCrate],
        [1.6, 1.5, 1.6, -12, 0, 26, matCrate],
        [1.6, 1.5, 1.6, 12, 0, 26, matCrate],
        [1.6, 1.5, 1.6, -12, 0, -26, matCrate],
        [1.6, 1.5, 1.6, 12, 0, -26, matCrate]
      ];
      coverList.forEach((c) => this._addSolidBox(c[0], c[1], c[2], c[3], c[4], c[5], c[6]));

      // Explosive-styled red industrial drums (cover props)
      const drumGeo = new THREE.CylinderGeometry(0.55, 0.55, 1.4, 12);
      [
        [-10, 6], [10, -6], [-26, 26], [26, -26], [26, 26], [-26, -26]
      ].forEach(([dx, dz]) => {
        const drum = new THREE.Mesh(drumGeo, matBarrel);
        drum.position.set(dx, 0.7, dz);
        drum.castShadow = true;
        drum.receiveShadow = true;
        this.scene.add(drum);
        this.rayTargets.push(drum);
        this.colliders.push({
          minX: dx - 0.55, maxX: dx + 0.55,
          minY: 0, maxY: 1.4,
          minZ: dz - 0.55, maxZ: dz + 0.55
        });
      });

      // Distant industrial skyline outside the cage for open-world depth
      const skyBuildingMat = new THREE.MeshStandardMaterial({ color: 0x3f4752, roughness: 0.95 });
      [
        [18, 24, 16, -72, -55], [22, 34, 18, -32, -82], [16, 20, 22, 24, -78],
        [24, 30, 18, 72, -45], [16, 26, 20, 78, 25], [20, 22, 16, -78, 35],
        [26, 28, 16, 15, 84], [18, 18, 18, -42, 78]
      ].forEach(([w, h, d, x, z]) => {
        const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), skyBuildingMat);
        b.position.set(x, h * 0.5, z);
        this.scene.add(b);
      });
    }

    /* ------------------------------------------------------------------------
     * ARTICULATED 3D AI BOTS (WITH SEPARATE HEAD HITBOX!)
     * ------------------------------------------------------------------------ */
    _createBotMesh(idx) {
      const group = new THREE.Group();
      const colors = [0x991b1b, 0x7c2d12, 0x1e293b, 0x4c1d95, 0x065f46, 0x9f1239];
      const vestColor = colors[idx % colors.length];

      const bodyMat = new THREE.MeshStandardMaterial({ color: vestColor, roughness: 0.72 });
      const skinMat = new THREE.MeshStandardMaterial({ color: 0xd6a580, roughness: 0.8 });
      const darkMat = new THREE.MeshStandardMaterial({ color: 0x1f242b, roughness: 0.65 });
      const helmetMat = new THREE.MeshStandardMaterial({ color: 0x2c343d, roughness: 0.5, metalness: 0.3 });

      // Legs
      const legL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.75, 0.24), darkMat);
      legL.position.set(-0.15, 0.375, 0);
      legL.castShadow = true;
      legL.userData.isHead = false;
      const legR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.75, 0.24), darkMat);
      legR.position.set(0.15, 0.375, 0);
      legR.castShadow = true;
      legR.userData.isHead = false;

      // Torso / Tactical Vest
      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.68, 0.32), bodyMat);
      torso.position.set(0, 1.09, 0);
      torso.castShadow = true;
      torso.userData.isHead = false;

      // Head + Helmet (separate headshot hitbox!)
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.36), skinMat);
      head.position.set(0, 1.62, 0);
      head.castShadow = true;
      head.userData.isHead = true;

      const helmet = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.2, 0.4), helmetMat);
      helmet.position.set(0, 1.75, 0);
      helmet.userData.isHead = true;

      // Simple Rifle
      const gun = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 0.65), darkMat);
      gun.position.set(0.34, 1.18, 0.28);
      gun.userData.isHead = false;

      // Muzzle flash
      const muzzle = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 6, 6),
        new THREE.MeshBasicMaterial({ color: 0xffc857, transparent: true, opacity: 0 })
      );
      muzzle.position.set(0.34, 1.18, 0.65);

      group.add(legL, legR, torso, head, helmet, gun, muzzle);

      // Attach bot reference on every hittable part
      const hitMeshes = [legL, legR, torso, head, helmet];
      return { group, legL, legR, muzzle, hitMeshes };
    }

    _spawnInitialBots() {
      this.bots.forEach((b) => this.scene.remove(b.mesh));
      this.bots = [];

      const names = ['VIPER', 'GHOST', 'REAPER', 'COBRA', 'SHADOW', 'APEX'];
      for (let i = 0; i < 6; i++) {
        const sp = BOT_SPAWNS[i % BOT_SPAWNS.length];
        const built = this._createBotMesh(i);
        built.group.position.copy(sp);
        this.scene.add(built.group);

        const bot = {
          id: i,
          name: names[i],
          mesh: built.group,
          legL: built.legL,
          legR: built.legR,
          muzzle: built.muzzle,
          hitMeshes: built.hitMeshes,
          hp: 100,
          maxHp: 100,
          alive: true,
          respawnTimer: 0,
          pos: sp.clone(),
          vel: new THREE.Vector3(),
          yaw: 0,
          fireCd: 0.8 + Math.random(),
          strafeDir: i % 2 === 0 ? 1 : -1,
          strafeTimer: 1.5 + Math.random(),
          patrolTarget: BOT_SPAWNS[(i + 3) % BOT_SPAWNS.length].clone(),
          walkCycle: Math.random() * Math.PI * 2,
          muzzleTimer: 0,
          weaponName: ['AK47', 'MP5', 'SHOTGUN'][i % 3]
        };

        bot.hitMeshes.forEach((m) => {
          m.userData.bot = bot;
          this.rayTargets.push(m);
        });

        this.bots.push(bot);
      }
    }

    /* ------------------------------------------------------------------------
     * WEAPONS STATE & EVENTS
     * ------------------------------------------------------------------------ */
    _resetWeapons() {
      WEAPON_DEFS.forEach((w) => {
        this.weapons[w.id] = {
          mag: w.magSize,
          reserve: w.reserveStart
        };
      });
      this.activeSlot = this.selectedStartSlot;
      this.reloading = false;
      this.reloadTimer = 0;
      this.ads = false;
      this._syncViewmodelVisibility();
      this._renderSlotStrip();
    }

    _activeDef() {
      return WEAPON_DEFS.find((w) => w.slot === this.activeSlot) || WEAPON_DEFS[0];
    }

    _syncViewmodelVisibility() {
      const def = this._activeDef();
      WEAPON_DEFS.forEach((w) => {
        this.viewmodels[w.id].group.visible = (w.id === def.id) && this.knifeTimer <= 0;
      });
      this.knifeVM.visible = this.knifeTimer > 0;
      this.elWpnName.textContent = def.name;
      this._renderSlotStrip();
    }

    _renderSlotStrip() {
      this.elSlotStrip.innerHTML = WEAPON_DEFS.map((w) => `
        <button type="button" class="wpn-slot ${w.slot === this.activeSlot ? 'active' : ''}" data-slot="${w.slot}">
          <span class="k">${w.slot}</span><span class="n">${w.short}</span>
        </button>
      `).join('');
    }

    _switchWeapon(slot) {
      if (slot === this.activeSlot || slot < 1 || slot > 4) return;
      this.prevSlot = this.activeSlot;
      this.activeSlot = slot;
      this.reloading = false;
      this.reloadTimer = 0;
      this.ads = false;
      this.switchAnim = 0.22;
      this.fireCd = 0.18;
      this.audio.playSwitch();
      this._syncViewmodelVisibility();
    }

    _startReload() {
      const def = this._activeDef();
      const st = this.weapons[def.id];
      if (this.reloading || st.mag >= def.magSize || st.reserve <= 0) return;
      this.reloading = true;
      this.reloadTimer = def.reloadTime;
      this.ads = false;
      this.audio.playReload();
    }

    _finishReload() {
      const def = this._activeDef();
      const st = this.weapons[def.id];
      const need = def.magSize - st.mag;
      const take = Math.min(need, st.reserve);
      st.mag += take;
      st.reserve -= take;
      this.reloading = false;
      this.reloadTimer = 0;
      this.audio.playSwitch();
    }

    /* ------------------------------------------------------------------------
     * EVENT BINDINGS
     * ------------------------------------------------------------------------ */
    _bindEvents() {
      window.addEventListener('resize', () => this._handleResize());

      document.addEventListener('pointerlockchange', () => {
        this.pointerLocked = (document.pointerLockElement === this.canvas);
        if (this.state === 'playing') {
          this.elLockHint.classList.toggle('hidden', this.pointerLocked || this.isTouch);
        }
      });

      this.canvas.addEventListener('click', () => {
        this.audio.unlock();
        if (this.state === 'playing' && !this.pointerLocked && !this.isTouch) {
          this._requestLock();
        }
      });

      window.addEventListener('mousemove', (e) => {
        if (this.state !== 'playing') return;
        if (this.pointerLocked) {
          this.player.yaw -= e.movementX * this.sensitivity;
          this.player.pitch = clamp(this.player.pitch - e.movementY * this.sensitivity, -1.48, 1.48);
        } else if (this.draggingLook) {
          const dx = e.clientX - this.lastDragX;
          const dy = e.clientY - this.lastDragY;
          this.lastDragX = e.clientX;
          this.lastDragY = e.clientY;
          this.player.yaw -= dx * this.sensitivity * 1.4;
          this.player.pitch = clamp(this.player.pitch - dy * this.sensitivity * 1.4, -1.48, 1.48);
        }
      });

      this.canvas.addEventListener('mousedown', (e) => {
        this.audio.unlock();
        if (this.state !== 'playing') return;
        if (e.button === 0) {
          this.firing = true;
          if (!this.pointerLocked && !this.isTouch) {
            this.draggingLook = true;
            this.lastDragX = e.clientX;
            this.lastDragY = e.clientY;
          }
          if (!this._activeDef().auto) this._tryFire();
        } else if (e.button === 2) {
          this.ads = true;
        }
      });

      window.addEventListener('mouseup', (e) => {
        if (e.button === 0) {
          this.firing = false;
          this.draggingLook = false;
        } else if (e.button === 2) {
          this.ads = false;
        }
      });

      this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

      this.canvas.addEventListener('wheel', (e) => {
        if (this.state !== 'playing') return;
        const dir = e.deltaY > 0 ? 1 : -1;
        let next = this.activeSlot + dir;
        if (next > 4) next = 1;
        if (next < 1) next = 4;
        this._switchWeapon(next);
      }, { passive: true });

      window.addEventListener('keydown', (e) => {
        const c = e.code;
        if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(c)) e.preventDefault();
        this.keys[c] = true;

        if (c === 'Escape') {
          if (this.state === 'playing') this.pauseMatch();
          else if (this.state === 'paused') this.resumeMatch();
          return;
        }

        if (c === 'KeyM') {
          const muted = this.audio.toggleMute();
          this.elMuteBtn.textContent = muted ? 'AUDIO OFF' : 'AUDIO ON';
          return;
        }

        if (this.state !== 'playing') return;
        this.audio.unlock();

        if (c === 'Digit1') this._switchWeapon(1);
        else if (c === 'Digit2') this._switchWeapon(2);
        else if (c === 'Digit3') this._switchWeapon(3);
        else if (c === 'Digit4') this._switchWeapon(4);
        else if (c === 'KeyQ') this._switchWeapon(this.prevSlot);
        else if (c === 'KeyR') this._startReload();
        else if (c === 'KeyF') this.ads = !this.ads;
        else if (c === 'KeyG') this._throwGrenade();
        else if (c === 'KeyV') this._knifeSlash();
        else if (c === 'KeyH' || c === 'KeyE') this._startHeal();
        else if (c === 'KeyC') this._trySlide();
      });

      window.addEventListener('keyup', (e) => {
        this.keys[e.code] = false;
      });

      // Menu gun selection
      document.getElementById('gunGrid').addEventListener('click', (e) => {
        const card = e.target.closest('.gun-card');
        if (!card) return;
        this.selectedStartSlot = parseInt(card.getAttribute('data-slot'), 10);
        document.querySelectorAll('.gun-card').forEach((el) => el.classList.remove('selected'));
        card.classList.add('selected');
      });

      // Mode selection
      document.querySelectorAll('.mode-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.matchMode = btn.getAttribute('data-mode');
          document.querySelectorAll('.mode-btn').forEach((b) => b.classList.remove('selected'));
          btn.classList.add('selected');
        });
      });

      // Weapon HUD strip click
      this.elSlotStrip.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-slot]');
        if (!btn) return;
        this._switchWeapon(parseInt(btn.getAttribute('data-slot'), 10));
      });

      // Buttons
      document.getElementById('startBtn').addEventListener('click', () => this.startMatch());
      document.getElementById('resumeBtn').addEventListener('click', () => this.resumeMatch());
      document.getElementById('restartBtnPause').addEventListener('click', () => this.startMatch());
      document.getElementById('menuBtnPause').addEventListener('click', () => this.returnToMenu());
      document.getElementById('restartBtnEnd').addEventListener('click', () => this.startMatch());
      this.elPauseBtn.addEventListener('click', () => this.pauseMatch());
      this.elMuteBtn.addEventListener('click', () => {
        const muted = this.audio.toggleMute();
        this.elMuteBtn.textContent = muted ? 'AUDIO OFF' : 'AUDIO ON';
      });

      this.elSensSlider.addEventListener('input', () => {
        const v = parseFloat(this.elSensSlider.value);
        this.sensitivity = 0.0008 + v * 0.00045;
        this.elSensVal.textContent = v.toFixed(1);
      });

      this._bindTouch();
    }

    _bindTouch() {
      const stick = document.getElementById('tStick');
      const knob = document.getElementById('tKnob');
      if (!stick || !knob) return;

      let sId = null;
      let lookId = null;
      let lx = 0, ly = 0;

      stick.addEventListener('touchstart', (e) => {
        e.preventDefault();
        this.audio.unlock();
        if (sId === null) sId = e.changedTouches[0].identifier;
      }, { passive: false });
      stick.addEventListener('touchmove', (e) => {
        e.preventDefault();
        for (const t of e.changedTouches) {
          if (t.identifier === sId) {
            const r = stick.getBoundingClientRect();
            let dx = t.clientX - (r.left + r.width / 2);
            let dy = t.clientY - (r.top + r.height / 2);
            const d = Math.hypot(dx, dy);
            if (d > 36) { dx = dx / d * 36; dy = dy / d * 36; }
            knob.style.transform = `translate(${dx}px,${dy}px)`;
            this.touchMove.x = dx / 36;
            this.touchMove.y = dy / 36;
          }
        }
      }, { passive: false });
      const endS = (e) => {
        for (const t of e.changedTouches) {
          if (t.identifier === sId) {
            sId = null; this.touchMove.x = 0; this.touchMove.y = 0;
            knob.style.transform = 'translate(0,0)';
          }
        }
      };
      stick.addEventListener('touchend', endS);
      stick.addEventListener('touchcancel', endS);

      this.canvas.addEventListener('touchstart', (e) => {
        if (this.state !== 'playing') return;
        const t = e.changedTouches[0];
        if (lookId === null) { lookId = t.identifier; lx = t.clientX; ly = t.clientY; }
      }, { passive: true });
      this.canvas.addEventListener('touchmove', (e) => {
        if (this.state !== 'playing') return;
        for (const t of e.changedTouches) {
          if (t.identifier === lookId) {
            this.player.yaw -= (t.clientX - lx) * 0.0055;
            this.player.pitch = clamp(this.player.pitch - (t.clientY - ly) * 0.0055, -1.4, 1.4);
            lx = t.clientX; ly = t.clientY;
          }
        }
      }, { passive: true });
      this.canvas.addEventListener('touchend', (e) => {
        for (const t of e.changedTouches) if (t.identifier === lookId) lookId = null;
      });

      const bindBtn = (id, down, up) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener('touchstart', (e) => { e.preventDefault(); this.audio.unlock(); down(); }, { passive: false });
        if (up) {
          el.addEventListener('touchend', up);
          el.addEventListener('touchcancel', up);
        }
      };
      bindBtn('tFire', () => { this.firing = true; if (!this._activeDef().auto) this._tryFire(); }, () => { this.firing = false; });
      bindBtn('tAds', () => { this.ads = !this.ads; });
      bindBtn('tJump', () => { this._doJump(); });
      bindBtn('tReload', () => { this._startReload(); });
      bindBtn('tGren', () => { this._throwGrenade(); });
      bindBtn('tNext', () => { this._switchWeapon((this.activeSlot % 4) + 1); });
    }

    _requestLock() {
      try {
        if (this.canvas.requestPointerLock) this.canvas.requestPointerLock();
      } catch (e) { /* fallback drag look active */ }
    }

    _handleResize() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    }

    /* ------------------------------------------------------------------------
     * MATCH LIFECYCLE
     * ------------------------------------------------------------------------ */
    startMatch() {
      this.audio.unlock();
      this.state = 'playing';
      this.player.pos.set(0, 0, 26);
      this.player.vel.set(0, 0, 0);
      this.player.yaw = 0;
      this.player.pitch = 0;
      this.player.hp = 100;
      this.player.armor = 50;
      this.player.medkits = 3;
      this.player.grenades = 3;
      this.player.healing = false;
      this.player.kills = 0;
      this.player.deaths = 0;
      this.player.headshots = 0;
      this.player.shotsFired = 0;
      this.player.shotsHit = 0;
      this.player.streak = 0;
      this.player.sliding = false;
      this.player.slideTimer = 0;
      this.player.slideCd = 0;

      this.killfeed = [];
      this.grenades.forEach((g) => this.scene.remove(g.mesh));
      this.grenades = [];
      this.tracers.forEach((t) => this.scene.remove(t.mesh));
      this.tracers = [];

      this._resetWeapons();
      this._spawnInitialBots();

      this.elMenu.classList.add('hidden');
      this.elPause.classList.add('hidden');
      this.elEnd.classList.add('hidden');
      this.elHud.classList.remove('hidden');
      this.elCrosshair.classList.remove('hidden');
      if (this.isTouch) this.elTouch.classList.remove('hidden');
      else this._requestLock();

      this.elTarget.textContent = this.matchMode === 'ffa' ? '/ 20' : 'ENDLESS';
      this._updateHUD();
    }

    pauseMatch() {
      this.state = 'paused';
      this.firing = false;
      this.ads = false;
      this.elScope.classList.add('hidden');
      this.elPause.classList.remove('hidden');
      if (document.pointerLockElement) document.exitPointerLock();
    }

    resumeMatch() {
      this.state = 'playing';
      this.elPause.classList.add('hidden');
      if (!this.isTouch) this._requestLock();
    }

    returnToMenu() {
      this.state = 'menu';
      this.elPause.classList.add('hidden');
      this.elHud.classList.add('hidden');
      this.elCrosshair.classList.add('hidden');
      this.elScope.classList.add('hidden');
      this.elTouch.classList.add('hidden');
      this.elMenu.classList.remove('hidden');
      if (document.pointerLockElement) document.exitPointerLock();
    }

    _endMatch(victory) {
      this.state = 'ended';
      this.firing = false;
      this.ads = false;
      this.elScope.classList.add('hidden');
      this.elCrosshair.classList.add('hidden');
      this.elTouch.classList.add('hidden');
      this.elEnd.classList.remove('hidden');
      if (document.pointerLockElement) document.exitPointerLock();

      this.elEndTitle.textContent = victory ? 'BOOYAH! VICTORY' : 'ELIMINATED';
      this.elEndTitle.style.color = victory ? '#f59e0b' : '#ef4444';
      const acc = this.player.shotsFired > 0
        ? Math.round((this.player.shotsHit / this.player.shotsFired) * 100) : 0;

      this.elEndStats.innerHTML = `
        <div class="end-stat"><div class="k">KILLS</div><div class="v">${this.player.kills}</div></div>
        <div class="end-stat"><div class="k">HEADSHOTS</div><div class="v">${this.player.headshots}</div></div>
        <div class="end-stat"><div class="k">ACCURACY</div><div class="v">${acc}%</div></div>
        <div class="end-stat"><div class="k">DEATHS</div><div class="v">${this.player.deaths}</div></div>
      `;
    }

    /* ------------------------------------------------------------------------
     * COMBAT ACTIONS: FIRE, RELOAD, KNIFE, GRENADE, HEAL, SLIDE
     * ------------------------------------------------------------------------ */
    _tryFire() {
      if (this.state !== 'playing' || this.fireCd > 0 || this.reloading || this.knifeTimer > 0) return;
      const def = this._activeDef();
      const st = this.weapons[def.id];
      if (st.mag <= 0) {
        this._startReload();
        return;
      }

      st.mag -= 1;
      this.fireCd = def.fireRate;
      this.flashTimer = 0.055;
      this.player.healing = false;
      this.player.shotsFired += 1;

      if (def.id === 'ak47') this.audio.playAK47();
      else if (def.id === 'mp5') this.audio.playMP5();
      else if (def.id === 'shotgun') {
        this.audio.playShotgun();
        this.pumpAnim = 0.42;
      } else if (def.id === 'awm') {
        this.audio.playAWM();
        this.boltAnim = 0.65;
      }

      // Recoil kick
      this.player.recoilPitch += def.recoilPitch * (this.ads ? 0.65 : 1.0);
      this.player.recoilYaw += (Math.random() - 0.5) * 2 * def.recoilYaw;
      this.player.shake = Math.max(this.player.shake, def.recoilPitch * 1.4);

      const spread = this.ads ? def.adsSpread : def.hipSpread;
      const origin = this.camera.position.clone();
      const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion).normalize();

      // World muzzle pos for tracer visuals
      const vm = this.viewmodels[def.id];
      const muzzleWorld = vm.parts.muzzlePos.clone();
      vm.group.localToWorld(muzzleWorld);

      let anyHit = false;
      let anyHS = false;
      let anyKill = false;

      const rc = new THREE.Raycaster();
      rc.far = def.range;

      for (let p = 0; p < def.pellets; p++) {
        const dir = forward.clone();
        dir.x += (Math.random() - 0.5) * 2 * spread;
        dir.y += (Math.random() - 0.5) * 2 * spread;
        dir.z += (Math.random() - 0.5) * 2 * spread;
        dir.normalize();

        rc.set(origin, dir);
        const hits = rc.intersectObjects(this.rayTargets, false);
        let endPt = origin.clone().addScaledVector(dir, def.range);

        if (hits.length > 0) {
          const hit = hits[0];
          endPt = hit.point;
          const bot = hit.object.userData.bot;
          if (bot && bot.alive) {
            const isHS = !!hit.object.userData.isHead;
            const dmg = Math.round(def.damage * (isHS ? def.headMult : 1));
            anyHit = true;
            if (isHS) anyHS = true;
            if (this._damageBot(bot, dmg, isHS, def.name)) anyKill = true;
            this._spawnSparks(hit.point, isHS ? 0xf59e0b : 0xef4444, isHS ? 10 : 6);
          } else {
            this._spawnSparks(hit.point, 0xe5d5b7, 4);
          }
        }
        this._spawnTracer(muzzleWorld, endPt, def.tracerColor, def.id === 'awm' ? 0.045 : 0.018);
      }

      if (anyHit) {
        this.player.shotsHit += 1;
        this._showHitmarker(anyHS, anyKill);
      }

      if (st.mag <= 0 && st.reserve > 0) {
        this._startReload();
      }
    }

    _knifeSlash() {
      if (this.knifeTimer > 0) return;
      this.knifeTimer = 0.34;
      this.ads = false;
      this.audio.playKnife();
      this._syncViewmodelVisibility();

      const origin = this.camera.position.clone();
      const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion).normalize();
      for (const b of this.bots) {
        if (!b.alive) continue;
        const toBot = b.pos.clone().add(new THREE.Vector3(0, 1.1, 0)).sub(origin);
        if (toBot.length() < 3.4 && toBot.normalize().dot(dir) > 0.55) {
          const killed = this._damageBot(b, 85, false, 'KNIFE');
          this._showHitmarker(false, killed);
        }
      }
    }

    _throwGrenade() {
      if (this.player.grenades <= 0) return;
      this.player.grenades -= 1;
      const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion).normalize();
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 10, 10),
        new THREE.MeshStandardMaterial({ color: 0x3b4d32, metalness: 0.4, roughness: 0.6 })
      );
      mesh.position.copy(this.camera.position).addScaledVector(dir, 0.9);
      this.scene.add(mesh);

      this.grenades.push({
        mesh,
        vel: dir.multiplyScalar(21).add(new THREE.Vector3(0, 5.5, 0)),
        fuse: 2.1
      });
    }

    _explodeGrenade(pos) {
      this.audio.playExplosion();
      this._spawnSparks(pos, 0xff9f1c, 36);
      this._spawnSparks(pos, 0xef4444, 24);
      this.player.shake = Math.max(this.player.shake, 0.25);

      const radius = 10.5;
      for (const b of this.bots) {
        if (!b.alive) continue;
        const d = b.pos.distanceTo(pos);
        if (d < radius) {
          const dmg = Math.round(145 * (1 - d / radius));
          this._damageBot(b, dmg, false, 'FRAG');
        }
      }

      const pd = this.player.pos.distanceTo(pos);
      if (pd < radius) {
        this._damagePlayer(Math.round(55 * (1 - pd / radius)));
      }
    }

    _startHeal() {
      if (this.player.healing || this.player.medkits <= 0 || this.player.hp >= this.player.maxHp) return;
      this.player.healing = true;
      this.player.healTimer = 1.6;
      this.ads = false;
      this.elHealWrap.classList.remove('hidden');
    }

    _trySlide() {
      const p = this.player;
      if (!p.onGround || p.slideTimer > 0 || p.slideCd > 0) return;
      const forward = new THREE.Vector3(-Math.sin(p.yaw), 0, -Math.cos(p.yaw));
      const right = new THREE.Vector3(Math.cos(p.yaw), 0, -Math.sin(p.yaw));
      const dir = new THREE.Vector3();
      if (this.keys['KeyW']) dir.add(forward);
      if (this.keys['KeyS']) dir.sub(forward);
      if (this.keys['KeyD']) dir.add(right);
      if (this.keys['KeyA']) dir.sub(right);
      if (dir.lengthSq() < 0.01) dir.copy(forward);
      dir.normalize();
      p.slideDir.copy(dir);
      p.sliding = true;
      p.slideTimer = 0.45;
      p.slideCd = 1.25;
      this.audio.playStep();
    }

    _doJump() {
      if (this.player.onGround || this.player.coyote > 0) {
        this.player.vel.y = 9.4;
        this.player.onGround = false;
        this.player.coyote = 0;
        this.player.sliding = false;
      }
    }

    _damageBot(bot, dmg, isHS, weaponName) {
      bot.hp -= dmg;
      if (bot.hp <= 0) {
        bot.alive = false;
        bot.mesh.visible = false;
        bot.respawnTimer = 2.6;
        this.player.kills += 1;
        this.player.streak += 1;
        if (isHS) this.player.headshots += 1;
        if (this.player.streak % 3 === 0) {
          this.player.medkits = Math.min(5, this.player.medkits + 1);
          this.player.grenades = Math.min(5, this.player.grenades + 1);
        }

        this.audio.playKill();
        this._pushKillfeed('HAMID', weaponName, bot.name, isHS);
        this.elKillBanner.textContent = isHS ? `HEADSHOT! ${bot.name}` : `ELIMINATED ${bot.name}`;
        this.bannerTimer = 1.8;

        if (this.matchMode === 'ffa' && this.player.kills >= 20) {
          this._endMatch(true);
        }
        return true;
      }
      return false;
    }

    _damagePlayer(dmg) {
      if (this.state !== 'playing') return;
      this.audio.playHurt();
      this.dmgFlash = Math.min(1, this.dmgFlash + 0.55);
      this.player.shake = Math.max(this.player.shake, 0.08);

      let rem = dmg;
      if (this.player.armor > 0) {
        const absorb = Math.min(this.player.armor, Math.round(rem * 0.6));
        this.player.armor -= absorb;
        rem -= absorb;
      }
      this.player.hp = Math.max(0, this.player.hp - rem);
      if (this.player.hp <= 0) {
        this.player.deaths += 1;
        this.player.streak = 0;
        if (this.matchMode === 'survival') {
          this._endMatch(false);
        } else {
          // Instant respawn in FFA mode
          this.player.pos.set(0, 0, 26);
          this.player.hp = 100;
          this.player.armor = 50;
          this.elKillBanner.textContent = 'RESPAWNED';
          this.bannerTimer = 1.4;
        }
      }
    }

    _showHitmarker(isHS, isKill) {
      this.hitmarkerTimer = 0.14;
      this.elHitmarker.classList.add('show');
      this.elHitmarker.classList.toggle('headshot', isHS && !isKill);
      this.elHitmarker.classList.toggle('kill', isKill);
      this.audio.playHitmarker(isHS || isKill);
    }

    _pushKillfeed(killer, wpn, victim, isHS) {
      this.killfeed.unshift({ killer, wpn, victim, isHS });
      if (this.killfeed.length > 4) this.killfeed.pop();
      this.elKillfeed.innerHTML = this.killfeed.map((k) => `
        <div class="kf-entry">
          <span>${k.killer}</span>
          <span class="kf-wpn">[${k.wpn}]</span>
          ${k.isHS ? '<span class="kf-hs">HS</span>' : ''}
          <span>${k.victim}</span>
        </div>
      `).join('');
    }

    _spawnTracer(start, end, colorHex, thickness) {
      const dist = start.distanceTo(end);
      if (dist < 0.5) return;
      const geo = new THREE.CylinderGeometry(thickness, thickness, dist, 4);
      geo.rotateX(Math.PI / 2);
      const mat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.85 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(start).lerp(end, 0.5);
      mesh.lookAt(end);
      this.scene.add(mesh);
      this.tracers.push({ mesh, life: 0.085, maxLife: 0.085 });
    }

    _spawnSparks(pos, colorHex, count) {
      for (let i = 0; i < count; i++) {
        const mesh = new THREE.Mesh(
          new THREE.BoxGeometry(0.11, 0.11, 0.11),
          new THREE.MeshBasicMaterial({ color: colorHex })
        );
        mesh.position.copy(pos);
        this.scene.add(mesh);
        this.particles.push({
          mesh,
          vel: new THREE.Vector3((Math.random() - 0.5) * 11, Math.random() * 7 + 2, (Math.random() - 0.5) * 11),
          life: 0.32 + Math.random() * 0.25
        });
      }
    }

    /* ------------------------------------------------------------------------
     * PHYSICS & COLLISION (AABBs + WALKABLE RAMPS)
     * ------------------------------------------------------------------------ */
    _getSupportY(x, z, currY) {
      let floorY = 0;
      // Ramps
      for (const r of this.ramps) {
        if (x >= r.minX && x <= r.maxX && z >= r.minZ && z <= r.maxZ) {
          const t = r.axis === 'z'
            ? (r.dir > 0 ? (z - r.minZ) / (r.maxZ - r.minZ) : (r.maxZ - z) / (r.maxZ - r.minZ))
            : (r.dir > 0 ? (x - r.minX) / (r.maxX - r.minX) : (r.maxX - x) / (r.maxX - r.minX));
          const ry = r.lowY + clamp(t, 0, 1) * (r.highY - r.lowY);
          if (ry <= currY + 0.95 && ry > floorY) floorY = ry;
        }
      }
      // Solid box tops (can jump onto crates, containers & decks!)
      for (const b of this.colliders) {
        if (x + PLAYER_RADIUS > b.minX && x - PLAYER_RADIUS < b.maxX &&
            z + PLAYER_RADIUS > b.minZ && z - PLAYER_RADIUS < b.maxZ) {
          if (b.maxY <= currY + 0.65 && b.maxY > floorY) {
            floorY = b.maxY;
          }
        }
      }
      return floorY;
    }

    _resolveHorizontal(pos, radius) {
      for (const b of this.colliders) {
        if (pos.y + 1.5 <= b.minY || pos.y + 0.55 >= b.maxY) continue;
        const cx = clamp(pos.x, b.minX, b.maxX);
        const cz = clamp(pos.z, b.minZ, b.maxZ);
        const dx = pos.x - cx;
        const dz = pos.z - cz;
        const dSq = dx * dx + dz * dz;
        if (dSq < radius * radius) {
          const d = Math.sqrt(dSq) || 0.001;
          const overlap = radius - d;
          pos.x += (dx / d) * overlap;
          pos.z += (dz / d) * overlap;
        }
      }
    }

    /* ------------------------------------------------------------------------
     * FRAME LOOP
     * ------------------------------------------------------------------------ */
    _animate() {
      requestAnimationFrame(() => this._animate());
      const dt = Math.min(0.05, this.clock.getDelta());

      if (this.state === 'menu') {
        this.menuAngle += dt * 0.14;
        this.camera.position.set(Math.sin(this.menuAngle) * 34, 14, Math.cos(this.menuAngle) * 34);
        this.camera.lookAt(0, 3.2, 0);
        this.renderer.render(this.scene, this.camera);
        return;
      }

      if (this.state === 'playing') {
        this._updatePlayer(dt);
        this._updateBots(dt);
        this._updateProjectilesAndFX(dt);
      }

      this.renderer.render(this.scene, this.camera);
    }

    _updatePlayer(dt) {
      const p = this.player;
      const def = this._activeDef();

      this.fireCd = Math.max(0, this.fireCd - dt);
      this.flashTimer = Math.max(0, this.flashTimer - dt);
      this.switchAnim = Math.max(0, this.switchAnim - dt);
      this.pumpAnim = Math.max(0, this.pumpAnim - dt);
      this.boltAnim = Math.max(0, this.boltAnim - dt);
      this.hitmarkerTimer = Math.max(0, this.hitmarkerTimer - dt);
      this.bannerTimer = Math.max(0, this.bannerTimer - dt);
      this.dmgFlash = Math.max(0, this.dmgFlash - dt * 1.8);
      p.slideCd = Math.max(0, p.slideCd - dt);
      p.shake = Math.max(0, p.shake - dt * 0.8);

      if (this.hitmarkerTimer <= 0) this.elHitmarker.classList.remove('show');
      if (this.bannerTimer <= 0) this.elKillBanner.textContent = '';

      if (this.knifeTimer > 0) {
        this.knifeTimer -= dt;
        const t = 1 - this.knifeTimer / 0.34;
        this.knifeVM.rotation.y = Math.sin(t * Math.PI) * 1.4;
        this.knifeVM.position.x = 0.32 - Math.sin(t * Math.PI) * 0.42;
        if (this.knifeTimer <= 0) this._syncViewmodelVisibility();
      }

      if (this.reloading) {
        this.reloadTimer -= dt;
        if (this.reloadTimer <= 0) this._finishReload();
      }

      if (p.healing) {
        p.healTimer -= dt;
        this.elHealProg.style.width = `${clamp(1 - p.healTimer / 1.6, 0, 1) * 100}%`;
        if (p.healTimer <= 0) {
          p.healing = false;
          p.medkits -= 1;
          p.hp = Math.min(p.maxHp, p.hp + 60);
          p.armor = Math.min(p.maxArmor, p.armor + 15);
          this.elHealWrap.classList.add('hidden');
          this.audio.playHeal();
        }
      }

      // Movement vector
      const forward = new THREE.Vector3(-Math.sin(p.yaw), 0, -Math.cos(p.yaw));
      const right = new THREE.Vector3(Math.cos(p.yaw), 0, -Math.sin(p.yaw));
      let moveX = this.touchMove.x;
      let moveZ = -this.touchMove.y;
      if (this.keys['KeyW'] || this.keys['ArrowUp']) moveZ += 1;
      if (this.keys['KeyS'] || this.keys['ArrowDown']) moveZ -= 1;
      if (this.keys['KeyD'] || this.keys['ArrowRight']) moveX += 1;
      if (this.keys['KeyA'] || this.keys['ArrowLeft']) moveX -= 1;

      const sprinting = !this.ads && (this.keys['ShiftLeft'] || this.keys['ShiftRight']) && moveZ > 0.1;
      const crouching = !!this.keys['KeyC'] && !p.sliding;

      if (p.sliding) {
        p.slideTimer -= dt;
        const sp = 14.5 * (0.45 + 0.55 * (p.slideTimer / 0.45));
        p.pos.x += p.slideDir.x * sp * dt;
        p.pos.z += p.slideDir.z * sp * dt;
        if (p.slideTimer <= 0) p.sliding = false;
      } else {
        const moveVec = new THREE.Vector3().addScaledVector(forward, moveZ).addScaledVector(right, moveX);
        if (moveVec.lengthSq() > 0.01) {
          moveVec.normalize();
          const speed = (sprinting ? 10.6 : crouching ? 4.4 : 7.6) * def.speedMult * (this.ads ? 0.65 : 1.0);
          p.pos.x += moveVec.x * speed * dt;
          p.pos.z += moveVec.z * speed * dt;
          p.bobTime += dt * (sprinting ? 14 : 9.5);
          p.stepAccum += dt * (sprinting ? 2.9 : 1.8);
          if (p.onGround && p.stepAccum >= 0.85) {
            p.stepAccum = 0;
            this.audio.playStep();
          }
        }
      }

      if (this.keys['Space']) this._doJump();

      // Gravity + ramp/container floor support
      p.vel.y -= GRAVITY * dt;
      p.pos.y += p.vel.y * dt;
      this._resolveHorizontal(p.pos, PLAYER_RADIUS);
      const supportY = this._getSupportY(p.pos.x, p.pos.z, p.pos.y);
      if (p.pos.y <= supportY) {
        p.pos.y = supportY;
        p.vel.y = 0;
        p.onGround = true;
        p.coyote = 0.12;
      } else {
        p.onGround = false;
        p.coyote = Math.max(0, p.coyote - dt);
      }

      // Smooth eye height for crouch/slide
      const targetEye = p.sliding ? SLIDE_EYE : crouching ? CROUCH_EYE : STAND_EYE;
      p.eyeHeight += (targetEye - p.eyeHeight) * Math.min(1, dt * 12);

      // Decay recoil smoothly
      p.recoilPitch += (0 - p.recoilPitch) * Math.min(1, dt * 10);
      p.recoilYaw += (0 - p.recoilYaw) * Math.min(1, dt * 10);

      // Camera transform + subtle screen shake
      const shX = (Math.random() - 0.5) * p.shake;
      const shY = (Math.random() - 0.5) * p.shake;
      this.camera.position.set(p.pos.x, p.pos.y + p.eyeHeight + Math.sin(p.bobTime) * 0.032, p.pos.z);
      this.camera.rotation.order = 'YXZ';
      this.camera.rotation.y = p.yaw + p.recoilYaw + shX;
      this.camera.rotation.x = clamp(p.pitch + p.recoilPitch + shY, -1.5, 1.5);

      // Dynamic FOV (ADS zoom + AWM scope!)
      const isScope = this.ads && def.id === 'awm' && !this.reloading;
      const targetFov = this.ads ? def.adsFov : sprinting ? 82 : BASE_FOV;
      if (Math.abs(this.camera.fov - targetFov) > 0.1) {
        this.camera.fov += (targetFov - this.camera.fov) * Math.min(1, dt * 14);
        this.camera.updateProjectionMatrix();
      }
      this.elScope.classList.toggle('hidden', !isScope);
      this.elCrosshair.classList.toggle('hidden', isScope);

      // Position active 3D weapon viewmodel
      const vm = this.viewmodels[def.id];
      vm.group.visible = !isScope && this.knifeTimer <= 0;
      const targetX = this.ads ? 0.0 : 0.28;
      const targetY = this.ads ? -0.11 : -0.22;
      const targetZ = this.ads ? -0.34 : -0.44;
      const bobX = Math.cos(p.bobTime * 0.5) * (this.ads ? 0.002 : 0.012);
      const bobY = Math.abs(Math.sin(p.bobTime)) * (this.ads ? 0.002 : 0.014);
      const reloadDrop = this.reloading ? -0.24 * Math.sin(clamp(1 - this.reloadTimer / def.reloadTime, 0, 1) * Math.PI) : 0;
      const switchDrop = this.switchAnim * -0.9;
      vm.group.position.set(targetX + bobX, targetY - bobY + reloadDrop + switchDrop, targetZ + p.recoilPitch * 0.9);
      vm.group.rotation.set(this.reloading ? -0.38 : p.recoilPitch * 1.4, 0, 0);

      // Shotgun pump rack & AWM bolt animations
      if (vm.parts.pump) {
        vm.parts.pump.position.z = -0.54 + Math.sin(clamp(this.pumpAnim / 0.42, 0, 1) * Math.PI) * 0.16;
      }
      if (vm.parts.bolt) {
        vm.parts.bolt.rotation.z = Math.sin(clamp(this.boltAnim / 0.65, 0, 1) * Math.PI) * 1.1;
      }
      if (vm.parts.flash) {
        vm.parts.flash.material.opacity = this.flashTimer > 0 ? 0.95 : 0;
        vm.parts.flash.rotation.z = Math.random() * Math.PI;
      }

      if (this.firing && def.auto) this._tryFire();

      // Throttled HUD + Radar sync
      this.hudAccum += dt;
      if (this.hudAccum >= 0.05) {
        this.hudAccum = 0;
        this._updateHUD();
        this._drawRadar();
      }
    }

    _updateBots(dt) {
      const pPos = this.player.pos;
      const rc = new THREE.Raycaster();

      for (const b of this.bots) {
        if (!b.alive) {
          b.respawnTimer -= dt;
          if (b.respawnTimer <= 0) {
            const sp = BOT_SPAWNS[Math.floor(Math.random() * BOT_SPAWNS.length)];
            b.pos.copy(sp);
            b.hp = b.maxHp;
            b.alive = true;
            b.mesh.visible = true;
          }
          continue;
        }

        b.muzzleTimer = Math.max(0, b.muzzleTimer - dt);
        b.muzzle.material.opacity = b.muzzleTimer > 0 ? 0.9 : 0;

        const toP = new THREE.Vector3(pPos.x - b.pos.x, 0, pPos.z - b.pos.z);
        const dist = toP.length();
        const seesPlayer = dist < 44;

        b.strafeTimer -= dt;
        if (b.strafeTimer <= 0) {
          b.strafeTimer = 1.4 + Math.random() * 1.4;
          b.strafeDir *= -1;
        }

        let moveVec = new THREE.Vector3();
        if (seesPlayer) {
          b.yaw = Math.atan2(toP.x, toP.z);
          const dirN = toP.clone().normalize();
          const strafe = new THREE.Vector3(-dirN.z, 0, dirN.x).multiplyScalar(b.strafeDir);
          moveVec.addScaledVector(strafe, 0.72);
          if (dist > 18) moveVec.addScaledVector(dirN, 0.65);
          else if (dist < 7) moveVec.addScaledVector(dirN, -0.5);

          // Shoot at player if LOS clear
          b.fireCd -= dt;
          if (b.fireCd <= 0) {
            b.fireCd = 0.65 + Math.random() * 0.85;
            const eye = b.pos.clone().add(new THREE.Vector3(0, 1.4, 0));
            const target = pPos.clone().add(new THREE.Vector3(0, 1.25, 0));
            const rayDir = target.sub(eye).normalize();
            rc.set(eye, rayDir);
            rc.far = dist + 0.5;
            const hits = rc.intersectObjects(this.rayTargets, false);
            const blocked = hits.length > 0 && !hits[0].object.userData.bot && hits[0].distance < dist - 0.8;
            if (!blocked) {
              b.muzzleTimer = 0.06;
              this.audio.playMP5(0.18);
              const end = pPos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 1.8, 1.2 + (Math.random() - 0.5) * 0.8, (Math.random() - 0.5) * 1.8));
              this._spawnTracer(eye, end, 0xff595e, 0.02);
              if (Math.random() < (dist < 20 ? 0.42 : 0.24)) {
                this._damagePlayer(6 + Math.floor(Math.random() * 6));
              }
            }
          }
        } else {
          // Patrol
          const toT = new THREE.Vector3(b.patrolTarget.x - b.pos.x, 0, b.patrolTarget.z - b.pos.z);
          if (toT.length() < 3) {
            b.patrolTarget.copy(BOT_SPAWNS[Math.floor(Math.random() * BOT_SPAWNS.length)]);
          } else {
            toT.normalize();
            moveVec.copy(toT);
            b.yaw = Math.atan2(toT.x, toT.z);
          }
        }

        if (moveVec.lengthSq() > 0.01) {
          moveVec.normalize();
          const bSpeed = seesPlayer ? 4.3 : 3.7;
          b.pos.x += moveVec.x * bSpeed * dt;
          b.pos.z += moveVec.z * bSpeed * dt;
          this._resolveHorizontal(b.pos, 0.55);
          b.walkCycle += dt * 9;
          b.legL.rotation.x = Math.sin(b.walkCycle) * 0.5;
          b.legR.rotation.x = -Math.sin(b.walkCycle) * 0.5;
        }

        b.pos.y = this._getSupportY(b.pos.x, b.pos.z, b.pos.y + 0.5);
        b.mesh.position.copy(b.pos);
        b.mesh.rotation.y = b.yaw;
      }
    }

    _updateProjectilesAndFX(dt) {
      // Grenades
      for (let i = this.grenades.length - 1; i >= 0; i--) {
        const g = this.grenades[i];
        g.vel.y -= GRAVITY * 0.85 * dt;
        g.mesh.position.addScaledVector(g.vel, dt);
        g.mesh.rotation.x += dt * 8;
        if (g.mesh.position.y < 0.16) {
          g.mesh.position.y = 0.16;
          g.vel.y *= -0.45;
          g.vel.x *= 0.72;
          g.vel.z *= 0.72;
        }
        g.fuse -= dt;
        if (g.fuse <= 0) {
          this._explodeGrenade(g.mesh.position.clone());
          this.scene.remove(g.mesh);
          this.grenades.splice(i, 1);
        }
      }

      // Tracers
      for (let i = this.tracers.length - 1; i >= 0; i--) {
        const tr = this.tracers[i];
        tr.life -= dt;
        tr.mesh.material.opacity = clamp(tr.life / tr.maxLife, 0, 1);
        if (tr.life <= 0) {
          this.scene.remove(tr.mesh);
          this.tracers.splice(i, 1);
        }
      }

      // Sparks / debris
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.vel.y -= 18 * dt;
        pt.mesh.position.addScaledVector(pt.vel, dt);
        pt.life -= dt;
        if (pt.life <= 0) {
          this.scene.remove(pt.mesh);
          this.particles.splice(i, 1);
        }
      }
    }

    _updateHUD() {
      const p = this.player;
      const def = this._activeDef();
      const st = this.weapons[def.id];

      this.elKills.textContent = String(p.kills);
      this.elHS.textContent = String(p.headshots);
      this.elAlive.textContent = String(this.bots.filter((b) => b.alive).length);

      this.elHpNum.textContent = String(Math.ceil(p.hp));
      this.elHpBar.style.width = `${(p.hp / p.maxHp) * 100}%`;
      this.elHpBar.classList.toggle('low', p.hp < 35);
      this.elArmorNum.textContent = String(Math.ceil(p.armor));
      this.elArmorBar.style.width = `${(p.armor / p.maxArmor) * 100}%`;
      this.elMedCount.textContent = String(p.medkits);
      this.elGrenCount.textContent = String(p.grenades);

      this.elAmmoCur.textContent = String(st.mag);
      this.elAmmoRes.textContent = `/ ${st.reserve}`;
      this.elReloadTag.classList.toggle('hidden', !this.reloading);
      this.elDmgVignette.style.opacity = String(this.dmgFlash);
    }

    _drawRadar() {
      const ctx = this.radarCtx;
      const w = this.radarCanvas.width;
      const h = this.radarCanvas.height;
      const cx = w * 0.5;
      const cy = h * 0.5;
      const range = 42;
      const scale = (w * 0.45) / range;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(8, 12, 18, 0.72)';
      ctx.fillRect(0, 0, w, h);

      // Rings
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 1;
      [0.45, 0.85].forEach((r) => {
        ctx.beginPath();
        ctx.arc(cx, cy, w * 0.5 * r, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Player facing cone
      ctx.fillStyle = 'rgba(245, 158, 11, 0.18)';
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, w * 0.48, -Math.PI / 2 - 0.55, -Math.PI / 2 + 0.55);
      ctx.closePath();
      ctx.fill();

      // Rotate relative to player yaw
      const cos = Math.cos(this.player.yaw);
      const sin = Math.sin(this.player.yaw);
      for (const b of this.bots) {
        if (!b.alive) continue;
        const dx = b.pos.x - this.player.pos.x;
        const dz = b.pos.z - this.player.pos.z;
        const rx = dx * cos - dz * sin;
        const rz = dx * sin + dz * cos;
        const px = cx + rx * scale;
        const py = cy + rz * scale;
        if (Math.hypot(px - cx, py - cy) < w * 0.46) {
          ctx.fillStyle = '#ef4444';
          ctx.beginPath();
          ctx.arc(px, py, 3.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Player center dot
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(cx, cy, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  window.addEventListener('load', () => {
    window.ironCageGame = new IronCageGame();
  });
})();

export interface Level {
	formatVersion?: number;
	title?: string;
	creators?: string;
	description?: string;
	complexity?: number;
	levelNodes?: LevelNode[];
	maxCheckpointCount?: number;
	ambienceSettings?: AmbienceSettings;
	tags?: string[];
	defaultSpawnPointID?: number;
	unlisted?: boolean;
	showReplays?: boolean; // true
	disablePracticeMode?: boolean;
}

export interface Vector {
	x?: number;
	y?: number;
	z?: number;
}

export interface Vector2 {
	x?: number;
	y?: number;
}

export interface Quaternion {
	x?: number;
	y?: number;
	z?: number;
	w?: number; // 1
}

export interface Color {
	r?: number;
	g?: number;
	b?: number;
	a?: number; // 1
}

export interface AmbienceSettings {
	skyZenithColor?: Color;
	skyHorizonColor?: Color;
	sunAltitude?: number;
	sunAzimuth?: number;
	sunSize?: number;
	fogDensity?: number;
	useAdvancedSunSettings?: boolean;
	sunColor?: Color;
	sunBrightness?: number;
	ambientColor?: Color;
	ambientBrightness?: number;
	starDensity?: number;
	starClustering?: number;
	starRotationEuler?: Vector;
	starSize?: number;
	starVisibility?: number;
	cloudColor?: Color;
	cloudShading?: number;
	cloudDensity?: number;
	cloudHeight?: number;
	cloudSpeedX?: number;
	cloudSpeedZ?: number;
}

export enum LevelNodeShape {
	START = 0,
	FINISH = 1,
	SIGN = 2,
	GRAVITY = 3,
	LOBBYTERMINAL = 4,
	PARTICLE_EMITTER = 5,
	SOUND = 6,
	GASM = 7,
	LIGHT = 8,
	__END_OF_SPECIAL_PARTS__ = 9,
	CUBE = 1000, // default
	SPHERE = 1001,
	CYLINDER = 1002,
	PYRAMID = 1003,
	PRISM = 1004,
	CONE = 1005,
	PYRAMIDSQUARE = 1006,
}

export enum LevelNodeMaterial {
	DEFAULT = 0,
	GRABBABLE = 1,
	ICE = 2,
	LAVA = 3,
	WOOD = 4,
	GRAPPLABLE = 5,
	GRAPPLABLE_LAVA = 6,
	GRABBABLE_CRUMBLING = 7,
	DEFAULT_COLORED = 8,
	BOUNCING = 9,
	SNOW = 10,
	TRIGGER = 11,
}

export enum LevelNodePattern {
	PATTERN_NONE = 0,
	PATTERN_STRIPES = 1,
	PATTERN_CHEVRONS = 2,
	PATTERN_WAVES = 3,
	PATTERN_SCALES = 4,
	PATTERN_CHECKERBOARD = 5,
	PATTERN_GRID = 6,
	PATTERN_BRICK = 7,
	PATTERN_STEPPING_STONES = 8,
	PATTERN_POLKA_DOTS = 9,
	PATTERN_DIAMONDS = 10,
	PATTERN_BASKET_WEAVE = 11,
	PATTERN_CAMOUFLAGE = 12,
}

export enum InterpolationType {
	LINEAR = 0,
	QUADRATIC_EASE_IN = 1,
	QUADRATIC_EASE_OUT = 2,
	QUADRATIC_EASE_IN_OUT = 3,
	SINUSOIDAL_EASE_IN = 4,
	SINUSOIDAL_EASE_OUT = 5,
	SINUSOIDAL_EASE_IN_OUT = 6,
	EXPONENTIAL_EASE_IN = 7,
	EXPONENTIAL_EASE_OUT = 8,
	EXPONENTIAL_EASE_IN_OUT = 9,
	CIRCULAR_EASE_IN = 10,
	CIRCULAR_EASE_OUT = 11,
	CIRCULAR_EASE_IN_OUT = 12,
	CUBIC_EASE_IN = 13,
	CUBIC_EASE_OUT = 14,
	CUBIC_EASE_IN_OUT = 15,
	QUARTIC_EASE_IN = 16,
	QUARTIC_EASE_OUT = 17,
	QUARTIC_EASE_IN_OUT = 18,
	QUINTIC_EASE_IN = 19,
	QUINTIC_EASE_OUT = 20,
	QUINTIC_EASE_IN_OUT = 21,
}

export interface LevelNodeGroup {
	position?: Vector;
	scale?: Vector; // { x: 1, y: 1, z: 1 }
	rotation?: Quaternion;
	childNodes?: LevelNode[];
	name?: string;
	physicsObject?: boolean;
	localPhysicsObject?: boolean;
	mass?: number;
}

export interface LevelNodeStart {
	position?: Vector;
	rotation?: Quaternion;
	radius?: number; // 0.5
	name?: string; // "start0"
	isHidden?: boolean;
}

export interface LevelNodeFinish {
	position?: Vector;
	radius?: number; // 0.5
}

export interface LevelNodeStatic {
	shape?: LevelNodeShape;
	material?: LevelNodeMaterial;
	position?: Vector;
	scale?: Vector; // { x: 1, y: 1, z: 1 }
	rotation?: Quaternion;
	color1?: Color;
	isNeon?: boolean;
	isTransparent?: boolean;
	color2?: Color;
	isGrabbable?: boolean;
	isGrapplable?: boolean;
	isPassable?: boolean;
	isGradient?: boolean;
	gradientDirection?: Vector;
	specularBrightness?: number;
	isAdditive?: boolean;
	pattern?: LevelNodePattern;
	patternScale?: number; // 1
	patternRotation?: number;
}

export interface LevelNodeCrumbling {
	shape?: LevelNodeShape;
	material?: LevelNodeMaterial; // proto.LevelNodeMaterial.GRABBABLE_CRUMBLING
	position?: Vector;
	scale?: Vector; // { x: 1, y: 1, z: 1 }
	rotation?: Quaternion;
	stableTime?: number; // 5
	respawnTime?: number; // 5
	isLocal?: boolean;
}

export interface LevelNodeSign {
	position?: Vector;
	rotation?: Quaternion;
	text?: string; // "Text"
	scale?: number; // 1
	color?: Color; // { r: 1, g: 1, b: 1 }
	hideModel?: boolean;
	weight?: LevelNodeSignSignFontWeight;
	isNeon?: boolean;
}

export interface LevelNodeGravity {
	mode?: LevelNodeGravityMode;
	position?: Vector;
	scale?: Vector; // { x: 1, y: 1, z: 1 }
	rotation?: Quaternion;
	direction?: Vector; // { x: 0, y: 1, z: 0 }
	hideParticles?: boolean;
}

export interface LevelNodeLobbyTerminal {
	position?: Vector;
	rotation?: Quaternion;
}

export interface LevelNodeParticleEmitter {
	position?: Vector;
	scale?: Vector; // { x: 1, y: 1, z: 1 }
	rotation?: Quaternion;
	particlesPerSecond?: number; // 10
	lifeSpan?: Vector2; // { x: 1, y: 2 }
	startColor?: Color; // { r: 1, g: 1, b: 1 }
	endColor?: Color;
	startSize?: Vector2; // { x: 1, y: 2 }
	endSize?: Vector2; // { x: 0.5, y: 1 }
	velocity?: Vector; // { x: 0.1, y: 0.1, z: 0.1 }
	velocityMin?: Vector; // { x: -0.1, y: -0.1, z: -0.1 }
	velocityMax?: Vector; // { x: 0.1, y: 0.1, z: 0.1 }
	accelerationMin?: Vector; // { x: -0.1, y: -0.1, z: -0.1 }
	accelerationMax?: Vector; // { x: 0.1, y: 0.1, z: 0.1 }
}

export interface TriggerSourceBasic {
	type?: TriggerSourceBasicType;
}

export interface TriggerSourceBlockNames {
	names?: string[];
}

export interface TriggerSourceHand {
	hand?: TriggerSourceHandHand;
	buttons?: TriggerSourceHandButton[];
}

export interface TriggerSource {
	triggerSourceBasic?: TriggerSourceBasic; // undefined
	triggerSourceBlockNames?: TriggerSourceBlockNames; // undefined
	triggerSourceHand?: TriggerSourceHand; // undefined
}

export interface TriggerTargetAnimation {
	objectID?: number;
	animationName?: string; // "idle"
	loop?: boolean;
	reverse?: boolean;
	mode?: TriggerTargetAnimationMode;
}

export interface TriggerTargetSound {
	objectID?: number;
	mode?: TriggerTargetSoundMode;
	repeat?: boolean;
}

export interface TriggerTargetGASM {
	objectID?: number;
	mode?: TriggerTargetGASMMode;
}

export interface TriggerTargetLight {
	objectID?: number;
	color?: Color;
	range?: number;
	brightness?: number;
	fadeDuration?: number;
}

export interface TriggerTargetSubLevel {
	levelIdentifier?: string; // "29r46v7djliny6t4rzvq7:1654257963"
	spawnPoint?: string; // "default"
}

export interface TriggerTargetAmbience {
	skyColor0?: Color;
	skyColor1?: Color;
	sunAltitude?: number;
	sunAzimuth?: number;
	sunSize?: number; // 1
	fogDensity?: number; // 1
	changeDuration?: number; // 1
	interpolationType?: InterpolationType;
	useAdvancedSunSettings?: boolean;
	sunColor?: Color;
	sunBrightness?: number;
	ambientColor?: Color;
	ambientBrightness?: number;
	starDensity?: number;
	starClustering?: number;
	starRotationEuler?: Vector;
	starSize?: number;
	starVisibility?: number;
	cloudColor?: Color;
	cloudShading?: number;
	cloudDensity?: number;
	cloudHeight?: number;
	cloudSpeedX?: number;
	cloudSpeedZ?: number;
}

export interface TriggerTarget {
	triggerTargetAnimation?: TriggerTargetAnimation; // undefined
	triggerTargetSubLevel?: TriggerTargetSubLevel; // undefined
	triggerTargetSound?: TriggerTargetSound; // undefined
	mode?: TriggerTargetMode;
	triggerTargetAmbience?: TriggerTargetAmbience; // undefined
	triggerTargetGASM?: TriggerTargetGASM; // undefined
	triggerTargetLight?: TriggerTargetLight; // undefined
}

export interface LevelNodeTrigger {
	shape?: LevelNodeShape;
	position?: Vector;
	scale?: Vector; // { x: 1, y: 1, z: 1 }
	rotation?: Quaternion;
	isShared?: boolean;
	triggerSources?: TriggerSource[];
	triggerTargets?: TriggerTarget[];
}

export interface SoundGeneratorParameters {
	volume?: number; // 1
	waveType?: SoundGeneratorParametersWaveType;
	envelopeAttack?: number;
	envelopeSustain?: number;
	envelopeRelease?: number;
	envelopePunch?: number;
	frequencyBase?: number;
	frequencyLimit?: number;
	frequencyRamp?: number;
	frequencyDeltaRamp?: number;
	vibratoStrength?: number;
	vibratoSpeed?: number;
	pitchJumpMod?: number;
	pitchJumpSpeed?: number;
	dutyCycle?: number;
	dutyCycleRamp?: number;
	repeatSpeed?: number;
	flangerFrequency?: number;
	flangerDepth?: number;
	lowPassFilterFrequency?: number;
	highPassFilterFrequency?: number;
	reverbDelay?: number;
	reverbDecayFactor?: number;
}

export interface LevelNodeSound {
	position?: Vector;
	parameters?: SoundGeneratorParameters;
	name?: string; // 'sound0'
	repeat?: boolean;
	volume?: number; // 1
	startActive?: boolean;
	rotation?: Quaternion;
	maxRangeFactor?: number; // 1
}

export interface LevelNodeGASM {
	position?: Vector;
	program?: ProgramData;
	connections?: LevelNodeGASMConnection[];
	startActive?: boolean;
	scale?: Vector; // { x: 1, y: 1, z: 1 }
	rotation?: Quaternion;
	isShared?: boolean;
	lateUpdate?: boolean;
}

export interface LevelNodeLight {
	position?: Vector;
	rotation?: Quaternion;
	type?: LevelNodeLightType;
	color?: Color;
	intensity?: number;
	range?: number; // 1
	angle?: number;
	distanceFalloffShape?: number;
	coneFalloffShape?: number;
	creationOrder?: number;
}

export interface AnimationFrame {
	time?: number;
	position?: Vector;
	rotation?: Quaternion;
}

export interface Animation {
	name?: string; // 'idle'
	frames?: AnimationFrame[];
	direction?: AnimationDirection;
	speed?: number; // 1
	interpolation?: AnimationInterpolation;
}

export interface LevelNode {
	levelNodeStart?: LevelNodeStart; // undefined
	levelNodeFinish?: LevelNodeFinish; // undefined
	levelNodeStatic?: LevelNodeStatic; // undefined
	levelNodeSign?: LevelNodeSign; // undefined
	levelNodeCrumbling?: LevelNodeCrumbling; // undefined
	isLocked?: boolean;
	levelNodeGroup?: LevelNodeGroup; // undefined
	levelNodeGravity?: LevelNodeGravity; // undefined
	levelNodeLobbyTerminal?: LevelNodeLobbyTerminal; // undefined
	levelNodeTrigger?: LevelNodeTrigger; // undefined
	levelNodeParticleEmitter?: LevelNodeParticleEmitter; // undefined
	levelNodeSound?: LevelNodeSound; // undefined
	levelNodeGASM?: LevelNodeGASM; // undefined
	levelNodeLight?: LevelNodeLight; // undefined
	animations?: Animation[];
	activeAnimation?: number;
}

export interface OperandData {
	type?: OperandDataType;
	index?: number; // undefined
	value?: number; // undefined
}

export interface InstructionData {
	type?: InstructionDataType;
	operands?: OperandData[];
}

export interface RegisterData {
	name?: string;
}

export interface LabelData {
	name?: string;
}

export interface ProgramData {
	inputRegisters?: RegisterData[];
	outputRegisters?: RegisterData[];
	workingRegisters?: RegisterData[]; // [{ name: 'R0' }, { name: 'R1' }, { name: 'R2' }, { name: 'R3' }, { name: 'R4' }, { name: 'R5' }, { name: 'R6' }, { name: 'R7' }]
	labels?: LabelData[];
	instructions?: InstructionData[];
	inoutRegisters?: RegisterData[];
}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface ProgrammablePositionData {}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface ProgrammableRotationData {}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface ProgrammableScaleData {}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface ProgrammableTriggerActive {}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface ProgrammablePlayerData {}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface ProgrammableSignData {}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface ProgrammableColorData {}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface ProgrammablePhysicsData {}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface ProgrammableLightData {}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface ProgrammablePlayerVariablesData {}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface ProgrammableLobbyVariablesData {}

export interface ProgrammablePropertyData {
	objectID?: number;
	components?: ProgrammablePropertyDataComponent[];
	position?: ProgrammablePositionData; // undefined
	triggerActive?: ProgrammableTriggerActive; // undefined
	rotation?: ProgrammableRotationData; // undefined
	player?: ProgrammablePlayerData; // undefined
	sign?: ProgrammableSignData; // undefined
	color?: ProgrammableColorData; // undefined
	scale?: ProgrammableScaleData; // undefined
	physics?: ProgrammablePhysicsData; // undefined
	light?: ProgrammableLightData; // undefined
	playerVariables?: ProgrammablePlayerVariablesData; // undefined
	lobbyVariables?: ProgrammableLobbyVariablesData; // undefined
}

export enum LevelNodeSignSignFontWeight {
	REGULAR = 0,
	LIGHT = 1,
	SEMIBOLD = 2,
	BOLD = 3,
	ITALIC = 4,
}

export enum LevelNodeGravityMode {
	DEFAULT = 0,
	NOLEGS = 1,
	MONKEY = 2,
}

export enum TriggerSourceBasicType {
	HAND = 0,
	HEAD = 1,
	GRAPPLE = 2,
	FEET = 3,
	BLOCK = 4,
	SPAWN = 5,
}

export enum TriggerSourceHandHand {
	BOTH = 0,
	LEFT = 1,
	RIGHT = 2,
}

export enum TriggerSourceHandButton {
	BOTTOM_BUTTON = 0,
	TOP_BUTTON = 1,
	GRAB = 2,
	TRIGGER = 3,
	TRIGGER_WITHOUT_GRAPPLE = 4,
}

export enum TriggerTargetAnimationMode {
	STOP = 0,
	START = 1,
	TOGGLE = 2,
	TOGGLE_REVERSE = 3, // default
	RESTART = 4,
	RESET = 5,
}

export enum TriggerTargetSoundMode {
	STOP = 0,
	START = 1,
	TOGGLE = 2,
	RESTART = 3, // default
	RESET = 4,
}

export enum TriggerTargetGASMMode {
	STOP = 0,
	START = 1,
	TOGGLE = 2,
	RESTART = 3, // default
	RESET = 4,
}

export enum TriggerTargetMode {
	ONENTER = 0,
	ONLEAVE = 1,
	ONENTERONLEAVE = 2,
	NONE = 3,
}

export enum SoundGeneratorParametersWaveType {
	Square = 0,
	Sawtooth = 1,
	Sine = 2,
	Noise = 3,
}

export interface LevelNodeGASMConnection {
	objectID?: number;
	name?: string;
	properties?: ProgrammablePropertyData[];
	type?: ConnectionType;
}

export enum LevelNodeLightType {
	POINT = 0,
	SPOT = 1,
}

export enum AnimationDirection {
	RESTART = 0,
	PINGPONG = 1,
}

export enum AnimationInterpolation {
	LINEAR = 0,
	CATMULL_ROM = 1,
}

export enum OperandDataType {
	OpInputRegister = 0,
	OpOutputRegister = 1,
	OpWorkingRegister = 2,
	OpSpecialRegister = 3,
	OpConstant = 4,
	OpLabel = 5,
	OpJumpAddress = 6,
	OpInOutRegister = 7,
}

export enum InstructionDataType {
	InNoop = 0,
	InSet = 1,
	InSwap = 2,
	InAdd = 3,
	InSub = 4,
	InMul = 5,
	InDiv = 6,
	InEqual = 7,
	InLess = 8,
	InGreater = 9,
	InAnd = 10,
	InOr = 11,
	InNot = 12,
	InLabel = 13,
	InGoto = 14,
	InIf = 15,
	InSleep = 16,
	InEnd = 17,
	InRand = 18,
	InFloor = 19,
	InMod = 20,
	InSin = 21,
	InCos = 22,
	InSqrt = 23,
	InAtan2 = 24,
	InPow = 25,
	InAbs = 26,
	InVecSet = 27,
	InVecAdd = 28,
	InVecSub = 29,
	InVecMul = 30,
	InVecScl = 31,
	InVecLen = 32,
	InVecDot = 33,
}

export interface ProgrammablePropertyDataComponent {
	inputRegisterIndex?: number; // -1
	outputRegisterIndex?: number; // -1
	inoutRegisterIndex?: number; // -1
}

export enum ConnectionType {
	NODE = 0,
	PLAYER = 1,
	LOBBY = 2,
}

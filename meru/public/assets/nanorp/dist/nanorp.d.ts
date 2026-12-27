export type Matrix = readonly [number, number, number, number, number, number];
export type Backend = 'cpu' | 'webgpu';
export type Source = Blob | ObjectSource;
export interface ObjectSource {
    read(path: string, signal: AbortSignal): Promise<Uint8Array>;
    has(path: string, signal: AbortSignal): Promise<boolean>;
}
export interface Options {
    backend: Backend;
    memoryBudget: number;
    prefetch?: boolean;
    fontResolver?: (request: FontRequest, signal: AbortSignal) => Promise<Uint8Array | null>;
}
export interface FontRequest {
    family?: string;
    postScriptName?: string;
    faceIndex: number;
}
export interface PageInfo {
    animation?: {
        readonly delays: readonly number[];
        readonly plays: number;
    };
    id: string;
    name: string;
    width: number;
    height: number;
}
export interface LayerState {
    visible: boolean;
    opacity: number;
    x: number;
    y: number;
}
export interface LayerControls {
    setLayerVisible(pageId: string, id: string, visible: boolean): void;
    setLayerOpacity(pageId: string, id: string, opacity: number): void;
    setLayerOffset(pageId: string, id: string, x: number, y: number): void;
    resetLayerState(pageId: string): void;
}
export interface LayerInfo extends LayerState {
    id: string;
    name: string;
    kind: string;
    children: readonly LayerInfo[];
}
export type DisplayQuality = 'full' | 'preview' | 'partial';
export interface DocumentHandle {
    readonly quality: DisplayQuality;
    readonly controls?: LayerControls;
    readonly format: string;
    snapshotId: string;
    pages: readonly PageInfo[];
    layers(pageId: string): Promise<readonly LayerInfo[]>;
    close(): Promise<void>;
}
export interface RequestFrame {
    frameIndex?: number;
    document: DocumentHandle;
    pageId: string;
    viewport: {
        width: number;
        height: number;
        transform: Matrix | readonly number[];
    };
    background?: readonly [number, number, number, number];
    mode?: 'strict' | 'diagnostic';
    signal?: AbortSignal;
}
export interface Diagnostic {
    code: string;
    location: string;
    message: string;
}
export interface Report {
    frameId: number;
    complete: boolean;
    warnings: readonly Diagnostic[];
}
export interface Stats {
    imageBytes: number;
    glyphUploads: number;
    layoutHits: number;
    colorTransforms: number;
    submissions: number;
    decodedTiles: number;
    cacheHits: number;
    residentBytes: number;
    cpuBytes: number;
    gpuBytes: number;
    sampleBytes: number;
    blockHits: number;
    frameHits: number;
    renderedBlocks: number;
    predictedBlocks: number;
    predictionFailures: number;
    directBlocks: number;
    peakResident: number;
    wasmBytes: number;
    fontBytes: number;
    transferBytes: number;
    copiedBytes: number;
    copyCount: number;
    copyMs: number;
    transientBytes: number;
    inFlightBytes: number;
    outputBytes: number;
    colorMs: number;
    textMs: number;
    blockEdge: number;
    pendingFrames: number;
}
export interface Renderer {
    open(source: Source, options?: {
        branch?: string;
        signal?: AbortSignal;
    }): Promise<DocumentHandle>;
    render(req: RequestFrame & {
        target: HTMLCanvasElement | OffscreenCanvas;
    }): Promise<Report>;
    bitmap(req: RequestFrame): Promise<Report & {
        image: ImageBitmap;
    }>;
    pixels(req: RequestFrame, format: 'srgb8' | 'linear32f'): Promise<Report & {
        width: number;
        height: number;
        data: Uint8ClampedArray | Float32Array;
    }>;
    stats(): Stats;
    dispose(): Promise<void>;
}
export declare const NanoRP: {
    create(options: Options): Promise<Renderer>;
};

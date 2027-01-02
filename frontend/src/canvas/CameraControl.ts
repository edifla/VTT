import type { GridPosition, GridSize, Point } from '@vtt/geometry';
import type { Camera } from '../types/Camera';
import type { CameraCommands } from '../types/CameraCommands';
import type { FreeArea } from '../types/FreeArea';
import type { MapMargins } from '../types/MapMargins';
import type { ScreenSize } from '../types/ScreenSize';
import { centerCameraOn, fitCamera, getCenter, getFreeArea, isSquareInside, moveCameraBy, zoomCameraAt } from './camera';

const ZOOM_STEP = 1.25;
const PAN_PORTION = 0.1;

export class CameraControl implements CameraCommands {
  private readonly followers = new Set<(camera: Camera) => void>();
  private camera: Camera = { x: 0, y: 0, zoom: 1 };
  private screen: ScreenSize | null = null;
  private grid: GridSize | null = null;
  private margins: MapMargins = { left: 0, right: 0 };

  constructor(onChange: (camera: Camera) => void) {
    this.followers.add(onChange);
  }

  get current(): Camera {
    return this.camera;
  }

  follow(show: (camera: Camera) => void): () => void {
    this.followers.add(show);
    show(this.camera);
    return () => { this.followers.delete(show); };
  }

  setMargins(margins: MapMargins): void {
    this.margins = margins;
  }

  resize(screen: ScreenSize): void {
    this.screen = screen;
    this.showWholeMap();
  }

  openScene(grid: GridSize): void {
    this.grid = grid;
    this.showWholeMap();
  }

  showWholeMap(): void {
    const area = this.getArea();
    if (this.grid && area) this.change(fitCamera(this.grid, area));
  }

  zoomIn(): void {
    this.zoomAtCenter(ZOOM_STEP);
  }

  zoomOut(): void {
    this.zoomAtCenter(1 / ZOOM_STEP);
  }

  zoomAt(point: Point, factor: number): void {
    this.change(zoomCameraAt(this.camera, point, factor));
  }

  pan({ x, y }: Point): void {
    const area = this.getArea();
    if (area) this.moveBy({ x: -x * area.width * PAN_PORTION, y: -y * area.height * PAN_PORTION });
  }

  reveal(position: GridPosition): void {
    const area = this.getArea();
    if (area && !isSquareInside(this.camera, position, area)) this.change(centerCameraOn(this.camera, position, area));
  }

  moveBy(movement: Point): void {
    this.change(moveCameraBy(this.camera, movement));
  }

  private zoomAtCenter(factor: number): void {
    const area = this.getArea();
    if (area) this.zoomAt(getCenter(area), factor);
  }

  private getArea(): FreeArea | null {
    return this.screen && getFreeArea(this.screen, this.margins);
  }

  private change(camera: Camera): void {
    this.camera = camera;
    this.followers.forEach((show) => { show(camera); });
  }
}

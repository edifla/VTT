import type { GridSize, Point } from '@vtt/geometry';
import type { Camera } from '../types/Camera';
import type { CameraCommands } from '../types/CameraCommands';
import type { FreeArea } from '../types/FreeArea';
import type { MapMargins } from '../types/MapMargins';
import type { ScreenSize } from '../types/ScreenSize';
import { fitCamera, getCenter, getFreeArea, moveCameraBy, zoomCameraAt } from './camera';

const ZOOM_STEP = 1.25;
const PAN_PORTION = 0.1;

export class CameraControl implements CameraCommands {
  private readonly onChange: (camera: Camera) => void;
  private camera: Camera = { x: 0, y: 0, zoom: 1 };
  private screen: ScreenSize | null = null;
  private grid: GridSize | null = null;
  private margins: MapMargins = { left: 0, right: 0 };

  constructor(onChange: (camera: Camera) => void) {
    this.onChange = onChange;
  }

  get current(): Camera {
    return this.camera;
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
    this.onChange(camera);
  }
}

import { Component, ElementRef, ViewChild, AfterViewInit, HostListener, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser, CommonModule } from '@angular/common';

// Imports de tus componentes
import { HeaderComponent } from "./components/header/header.component";
import { AboutComponent } from "./components/about/about.component";
import { ContactComponent } from "./components/contact/contact.component";
import { HiComponent } from "./components/hi/hi.component";
import { ProjectsComponent } from "./components/projects/projects.component";
import { TecnoComponent } from "./components/tecno/tecno.component";
import { IdeasComponent } from "./components/ideas/ideas.component";

interface Blob {
  x: number; y: number; radius: number;
  vx: number; vy: number; baseVx: number; baseVy: number;
  color: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule, // Necesario para directivas como ngIf, etc.
    HeaderComponent, AboutComponent, ContactComponent, HiComponent, 
    ProjectsComponent, TecnoComponent, IdeasComponent
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements AfterViewInit {
  
  @ViewChild('interactiveCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  private ctx!: CanvasRenderingContext2D;
  private blobs: Blob[] = [];
  private colors = 
  [
  '#510a2d',
  '#7b0f41',
  '#9f1855',
  '#c0206a'
  ];

//Colores que me gustaron
//['#6d0d3a', '#9e1553', '#c91f69', '#f53284']
//['#0a3c6f', '#125a9e', '#1a78ce', '#2a92ff']
//['#8c1e32', '#b3243e', '#d92e4f', '#ff3b63']
//['#b24a00', '#d85c02', '#f87306', '#ff8f2c']

  private baseSpeed = 0.4;
  private clickForce = 8;
  private scrollForce = 2.5;
  private dampingFactor = 0.02;
  private boundaryThreshold = 250;
  private boundaryForceFactor = 0.001;

  // Inyectamos PLATFORM_ID para saber si estamos en el servidor o en el navegador.
  constructor(@Inject(PLATFORM_ID) private platformId: Object) {}

  ngAfterViewInit(): void {
    // ESTA ES LA CORRECCIÓN: Solo ejecutamos la lógica del canvas si estamos en un navegador.
    if (isPlatformBrowser(this.platformId)) {
      this.initCanvas();
      this.createBlobs();
      this.animate();
    }
  }

  private initCanvas(): void {
    const canvas = this.canvasRef.nativeElement;
    this.ctx = canvas.getContext('2d')!;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    this.ctx.filter = 'blur(80px)';
  }

  private createBlobs(): void {
    const blobCount = 5;
    for (let i = 0; i < blobCount; i++) {
      const baseVx = (Math.random() - 0.5) * this.baseSpeed;
      const baseVy = (Math.random() - 0.5) * this.baseSpeed;
      this.blobs.push({
        x: Math.random() * this.canvasRef.nativeElement.width,
        y: Math.random() * this.canvasRef.nativeElement.height,
        radius: Math.random() * 200 + 150,
        vx: baseVx, vy: baseVy, baseVx: baseVx, baseVy: baseVy,
        color: this.colors[i % this.colors.length]
      });
    }
  }

  private animate(): void {
    if (!isPlatformBrowser(this.platformId)) return; // Doble seguridad

    this.ctx.clearRect(0, 0, this.canvasRef.nativeElement.width, this.canvasRef.nativeElement.height);
    const canvas = this.canvasRef.nativeElement;

    this.blobs.forEach(blob => {
      blob.vx += (blob.baseVx - blob.vx) * this.dampingFactor;
      blob.vy += (blob.baseVy - blob.vy) * this.dampingFactor;

      if (blob.x < this.boundaryThreshold) blob.vx += (this.boundaryThreshold - blob.x) * this.boundaryForceFactor;
      if (blob.x > canvas.width - this.boundaryThreshold) blob.vx -= (blob.x - (canvas.width - this.boundaryThreshold)) * this.boundaryForceFactor;
      if (blob.y < this.boundaryThreshold) blob.vy += (this.boundaryThreshold - blob.y) * this.boundaryForceFactor;
      if (blob.y > canvas.height - this.boundaryThreshold) blob.vy -= (blob.y - (canvas.height - this.boundaryThreshold)) * this.boundaryForceFactor;
      
      blob.x += blob.vx;
      blob.y += blob.vy;

      if (blob.x < blob.radius || blob.x > canvas.width - blob.radius) blob.vx *= -1;
      if (blob.y < blob.radius || blob.y > canvas.height - blob.radius) blob.vy *= -1;
      
      this.ctx.beginPath();
      this.ctx.arc(blob.x, blob.y, blob.radius, 0, Math.PI * 2);
      this.ctx.fillStyle = blob.color;
      this.ctx.fill();
    });

    requestAnimationFrame(this.animate.bind(this));
  }
  
  private agitateBlobs(force: number): void {
    this.blobs.forEach(blob => {
      blob.vx += (Math.random() - 0.5) * force;
      blob.vy += (Math.random() - 0.5) * force;
    });
  }

  @HostListener('window:click')
  onMouseClick(): void {
    if (isPlatformBrowser(this.platformId)) this.agitateBlobs(this.clickForce);
  }

  @HostListener('window:scroll')
  onWindowScroll(): void {
    if (isPlatformBrowser(this.platformId)) this.agitateBlobs(this.scrollForce);
  }
  
  @HostListener('window:resize')
  onResize(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.initCanvas(); // Re-inicializa para obtener el nuevo tamaño
    }
  }
}
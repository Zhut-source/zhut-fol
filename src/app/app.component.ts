// src/app/app.component.ts
// src/app/app.component.ts
import { Component, ElementRef, ViewChild, AfterViewInit, HostListener } from '@angular/core';
// ... tus otros imports
import { HeaderComponent } from "./components/header/header.component";
import { AboutComponent } from "./components/about/about.component";
import { ContactComponent } from "./components/contact/contact.component";
import { HiComponent } from "./components/hi/hi.component";
import { ProjectsComponent } from "./components/projects/projects.component";
import { TecnoComponent } from "./components/tecno/tecno.component";
import { IdeasComponent } from "./components/ideas/ideas.component";


interface Blob {
  x: number;
  y: number;
  radius: number;
  vx: number;
  vy: number;
  baseVx: number;
  baseVy: number;
  color: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [HeaderComponent, AboutComponent, ContactComponent, HiComponent, ProjectsComponent, TecnoComponent, IdeasComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements AfterViewInit {
  
  
  @ViewChild('interactiveCanvas') canvasRef!: ElementRef<HTMLCanvasElement>;

  private ctx!: CanvasRenderingContext2D;
  private blobs: Blob[] = [];
  private colors = ['#9333ea', '#f472b6', '#a855f7', '#ec4899'];

  // --- Parámetros para jugar fácilmente ---
  private baseSpeed = 0.4;
  private clickForce = 8;
  private dampingFactor = 0.02;
  
  // --- Novedad: Nuevos parámetros para las nuevas características ---
  private scrollForce = 2.5;                // Fuerza del "alboroto" al hacer scroll (más pequeña que el click)
  private boundaryThreshold = 350;          // A qué distancia del borde empieza la "repulsión"
  private boundaryForceFactor = 0.001;      // Qué tan fuerte es la repulsión de los bordes

  ngAfterViewInit(): void {
    this.initCanvas();
    this.createBlobs();
    this.animate();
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
        vx: baseVx,
        vy: baseVy,
        baseVx: baseVx,
        baseVy: baseVy,
        color: this.colors[i % this.colors.length]
      });
    }
  }

  private animate(): void {
    this.ctx.clearRect(0, 0, this.canvasRef.nativeElement.width, this.canvasRef.nativeElement.height);

    this.blobs.forEach(blob => {
      // 1. Amortiguación para volver a la calma
      blob.vx += (blob.baseVx - blob.vx) * this.dampingFactor;
      blob.vy += (blob.baseVy - blob.vy) * this.dampingFactor;

      // --- Novedad: Lógica de "Límites Suaves" para evitar atascos ---
      const canvas = this.canvasRef.nativeElement;

      // Cerca del borde izquierdo
      if (blob.x < this.boundaryThreshold) {
        blob.vx += (this.boundaryThreshold - blob.x) * this.boundaryForceFactor;
      }
      // Cerca del borde derecho
      if (blob.x > canvas.width - this.boundaryThreshold) {
        blob.vx -= (blob.x - (canvas.width - this.boundaryThreshold)) * this.boundaryForceFactor;
      }
      // Cerca del borde superior
      if (blob.y < this.boundaryThreshold) {
        blob.vy += (this.boundaryThreshold - blob.y) * this.boundaryForceFactor;
      }
      // Cerca del borde inferior
      if (blob.y > canvas.height - this.boundaryThreshold) {
        blob.vy -= (blob.y - (canvas.height - this.boundaryThreshold)) * this.boundaryForceFactor;
      }
      
      // 2. Actualizar posición
      blob.x += blob.vx;
      blob.y += blob.vy;

      // 3. Rebote en los bordes (como medida de seguridad)
      if (blob.x < blob.radius || blob.x > canvas.width - blob.radius) blob.vx *= -1;
      if (blob.y < blob.radius || blob.y > canvas.height - blob.radius) blob.vy *= -1;
      
      // 4. Dibujar la gota
      this.ctx.beginPath();
      this.ctx.arc(blob.x, blob.y, blob.radius, 0, Math.PI * 2);
      this.ctx.fillStyle = blob.color;
      this.ctx.fill();
    });

    requestAnimationFrame(this.animate.bind(this));
  }
  
  @HostListener('window:click')
  onMouseClick(): void {
    this.agitateBlobs(this.clickForce);
  }

  // --- Novedad: Listener para el evento 'scroll' ---
  @HostListener('window:scroll')
  onWindowScroll(): void {
    // Usamos una fuerza menor para el scroll
    this.agitateBlobs(this.scrollForce);
  }
  
  // --- Novedad: Función reutilizable para "alborotar" las gotas ---
  // Así no repetimos código en onMouseClick y onWindowScroll
  private agitateBlobs(force: number): void {
    this.blobs.forEach(blob => {
      blob.vx += (Math.random() - 0.5) * force;
      blob.vy += (Math.random() - 0.5) * force;
    });
  }

  @HostListener('window:resize')
  onResize(): void {
    this.canvasRef.nativeElement.width = window.innerWidth;
    this.canvasRef.nativeElement.height = window.innerHeight;
    this.ctx.filter = 'blur(80px)';
  }
}
import { Component, HostListener  } from '@angular/core';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss'
})
export class HeaderComponent {

  isScrolled = false;
  isMenuOpen = false;
  
  toggleMenu() {
    this.isMenuOpen = !this.isMenuOpen; 
  }
  
  closeMenu() {
    this.isMenuOpen = false;
  }

  @HostListener('window:scroll', [])
  onWindowScroll() {
    // window.scrollY nos da la posición vertical del scroll.
    // Si es mayor que 10px (usamos 10 en lugar de 0 para evitar activaciones accidentales),
    // establecemos isScrolled en 'true'. De lo contrario, en 'false'.
    this.isScrolled = window.scrollY > 10;
  }
 
  
  

}

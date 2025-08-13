import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NzBadgeModule } from 'ng-zorro-antd/badge';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzLayoutModule } from 'ng-zorro-antd/layout';
import { CartBadgeComponent } from "./cart/cart-badge/cart-badge.component";
import { NzFloatButtonModule } from 'ng-zorro-antd/float-button';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet, 
    NzLayoutModule, 
    NzBadgeModule, 
    NzIconModule, 
    CartBadgeComponent,
    NzFloatButtonModule
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'angular-shop';

  openChange(e: any) {
    console.log('openChange', e);
  }
}

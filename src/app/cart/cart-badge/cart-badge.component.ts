import { Component } from '@angular/core';
import { NzBadgeModule } from 'ng-zorro-antd/badge';
import { NzIconModule } from 'ng-zorro-antd/icon';

@Component({
  selector: 'app-cart-badge',
  imports: [NzBadgeModule, NzIconModule],
  templateUrl: './cart-badge.component.html',
  styleUrl: './cart-badge.component.scss'
})
export class CartBadgeComponent {

}

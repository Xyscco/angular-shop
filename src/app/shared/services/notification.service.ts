import { Injectable, inject } from '@angular/core';
import { NzMessageService } from 'ng-zorro-antd/message';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private readonly message = inject(NzMessageService);

  createMessage(type: 'success' | 'error' | 'warning', msg: string): void {
    this.message.create(type, msg);
  }
}

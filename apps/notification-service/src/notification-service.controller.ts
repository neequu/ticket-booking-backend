import { Controller } from '@nestjs/common';
import { EventPattern } from '@nestjs/microservices';
import { NotificationService } from './notification-service.service';
import { NOTIFICATION_PATTERNS } from '@app/common';

@Controller()
export class NotificationServiceController {
  constructor(private readonly notificationService: NotificationService) {}

  @EventPattern(NOTIFICATION_PATTERNS.TICKET_BOOKED)
  async handleTicketBooked() {
    await this.notificationService.sendBookingConfirmation();
  }
}

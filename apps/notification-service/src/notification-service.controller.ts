import { Controller } from '@nestjs/common';
import { EventPattern } from '@nestjs/microservices';
import { NotificationServiceService } from './notification-service.service';
import { NOTIFICATION_PATTERNS } from '@app/common';

@Controller()
export class NotificationServiceController {
  constructor(private readonly notificationService: NotificationServiceService) {}

  @EventPattern(NOTIFICATION_PATTERNS.TICKET_BOOKED)
  async handleTicketBooked() {
    console.log(`[RabbitMQ Consumer] Event received: ${NOTIFICATION_PATTERNS.TICKET_BOOKED}`);
    await this.notificationService.sendBookingConfirmation();
  }
}

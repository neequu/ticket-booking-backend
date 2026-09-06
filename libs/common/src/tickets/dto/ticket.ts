import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type, Transform, Expose } from 'class-transformer';
import {
  IsArray,
  IsDate,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Min,
  ValidateNested,
  IsUUID,
} from 'class-validator';

export class CreateTicketInventoryDto {
  @ApiProperty({
    description: 'Name of the ticket category (e.g., VIP, General Admission)',
    example: 'VIP',
    maxLength: 80,
  })
  @IsString()
  @IsNotEmpty({ message: 'Ticket name is required.' })
  @Length(1, 80, { message: 'Ticket name must not exceed 80 characters.' })
  @Transform(({ value }: { value: string }) => value?.trim())
  name!: string;

  @ApiProperty({
    description: 'Ticket price in the lowest currency denomination (e.g., cents)',
    example: 5000,
    minimum: 0,
  })
  @IsInt({ message: 'Price must be an integer.' })
  @Min(0, { message: 'Price cannot be negative.' })
  @Type(() => Number)
  price!: number;

  @ApiProperty({
    description: 'Total number of tickets available for this tier',
    example: 100,
    minimum: 1,
  })
  @IsInt({ message: 'Quantity must be an integer.' })
  @Min(1, { message: 'Quantity must be at least 1.' })
  @Type(() => Number)
  quantity!: number;
}

export class CreateShowDto {
  @ApiProperty({
    description: 'Title of the show',
    example: 'Rock Concert 2026',
    maxLength: 255,
  })
  @IsString()
  @IsNotEmpty({ message: 'Show title is required.' })
  @Length(1, 255, { message: 'Title must not exceed 255 characters.' })
  @Transform(({ value }: { value: string }) => value?.trim())
  title!: string;

  @ApiPropertyOptional({
    description: 'Detailed description of the show',
    example: 'Live performance featuring top classic rock artists.',
  })
  @IsOptional()
  @IsString()
  @Transform(({ value }: { value: string }) => value?.trim())
  description?: string;

  @ApiProperty({
    description: 'Scheduled start time of the show in ISO 8601 format',
    example: '2026-12-01T20:00:00.000Z',
  })
  @Type(() => Date)
  @IsDate({ message: 'startTime must be a valid ISO date string or Date object.' })
  startTime!: Date;

  @ApiProperty({
    description: 'List of ticket tiers/inventories for this show',
    type: [CreateTicketInventoryDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateTicketInventoryDto)
  tickets!: CreateTicketInventoryDto[];
}

export class CreateBookingDto {
  @ApiProperty({
    description: 'Target inventory UUID identifier',
    example: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  })
  @IsUUID()
  inventoryId!: string;

  @ApiProperty({
    description: 'Total number of tickets available for this tier',
    example: 100,
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  quantity!: number;
}

export class TicketInventoryResponseDto {
  @ApiProperty({
    description: 'Unique inventory UUID identifier',
    example: 'c1b4e5f0-8a2b-4c3d-9e5f-6a7b8c9d0e1f',
  })
  @Expose()
  id!: string;

  @ApiProperty({
    description: 'Associated show UUID identifier',
    example: 'f2d3e4c5-b6a7-8901-2345-6789abcdef01',
  })
  @Expose()
  showId!: string;

  @ApiProperty({
    description: 'Name of the ticket tier/category',
    example: 'VIP',
  })
  @Expose()
  name!: string;

  @ApiProperty({
    description: 'Ticket price in lowest currency unit (e.g., cents)',
    example: 5000,
  })
  @Expose()
  price!: number;

  @ApiProperty({
    description: 'Total quantity created for this tier',
    example: 100,
  })
  @Expose()
  totalQuantity!: number;

  @ApiProperty({
    description: 'Remaining available count for booking',
    example: 100,
  })
  @Expose()
  availableCount!: number;
}

export class ShowResponseDto {
  @ApiProperty({
    description: 'Unique show UUID identifier',
    example: 'f2d3e4c5-b6a7-8901-2345-6789abcdef01',
  })
  @Expose()
  id!: string;

  @ApiProperty({
    description: 'Title of the show',
    example: 'Rock Concert 2026',
  })
  @Expose()
  title!: string;

  @ApiPropertyOptional({
    description: 'Detailed description of the show',
    example: 'Live performance featuring top classic rock artists.',
    nullable: true,
  })
  @Expose()
  description?: string | null;

  @ApiProperty({
    description: 'Scheduled start time in ISO 8601 format',
    example: '2026-12-01T20:00:00.000Z',
  })
  @Expose()
  @Type(() => Date)
  startTime!: Date;

  @ApiProperty({
    description: 'Creation timestamp',
    example: '2026-09-07T01:30:00.000Z',
  })
  @Expose()
  @Type(() => Date)
  createdAt!: Date;

  @ApiProperty({
    description: 'List of ticket inventories created for this show',
    type: [TicketInventoryResponseDto],
  })
  @Expose()
  @Type(() => TicketInventoryResponseDto)
  tickets!: TicketInventoryResponseDto[];
}

export class BookingResponseDto {
  @ApiProperty({
    description: 'Unique booking UUID identifier',
    example: 'e5f6a7b8-c9d0-1e2f-3a4b-5c6d7e8f9a0b',
  })
  @Expose()
  id!: string;

  @ApiProperty({
    description: 'Target inventory UUID identifier',
    example: 'c1b4e5f0-8a2b-4c3d-9e5f-6a7b8c9d0e1f',
  })
  @Expose()
  inventoryId!: string;

  @ApiProperty({
    description: 'User UUID identifier who made the booking',
    example: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  })
  @Expose()
  userId!: string;

  @ApiProperty({
    description: 'Booking creation timestamp',
    example: '2026-09-07T01:35:00.000Z',
  })
  @Expose()
  @Type(() => Date)
  createdAt!: Date;

  @ApiPropertyOptional({
    description: 'Associated inventory details if hydrated',
    type: () => TicketInventoryResponseDto,
  })
  @Expose()
  @Type(() => TicketInventoryResponseDto)
  inventory?: TicketInventoryResponseDto;
}

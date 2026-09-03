import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type, Transform } from 'class-transformer';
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

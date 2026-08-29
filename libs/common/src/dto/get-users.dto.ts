import { IsNotEmpty, IsNumber, IsString, IsUUID, Min } from 'class-validator';

export class UserDashboardResponseDto {
  /**
   * The unique identifier of the user (UUID v4)
   * @example "69bba242-b36d-49da-a2f0-123456789abc"
   */
  @IsUUID()
  id!: string;

  /**
   * Full name of the user
   * @example "John Doe"
   */
  @IsString()
  @IsNotEmpty()
  name!: string;

  /**
   * Total price related to user bookings
   * @example 49.99
   */
  @IsNumber()
  @Min(0)
  price!: number;
}

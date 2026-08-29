import { IsNotEmpty, IsString } from 'class-validator';

export class UpdateUserDto {
  /**
   * Full name of the user
   * @example "John Doe"
   */
  @IsString()
  @IsNotEmpty()
  name!: string;
}


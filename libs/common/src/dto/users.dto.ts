import { IsNotEmpty, IsNumber, IsString, Min } from 'class-validator';

export class UserDto {

  @IsNumber()
  @Min(1)
  id!: number;

  /**
   * Full name of the user
   * @example "John Doe"
   */
  @IsString()
  @IsNotEmpty()
  name!: string;
}

export class CreateUserDto {
  /**
   * Full name of the user
   * @example "John Doe"
   */
  @IsString()
  @IsNotEmpty()
  name!: string;
}

export class UpdateUserDto {
  /**
   * Full name of the user
   * @example "John Doe"
   */
  @IsString()
  @IsNotEmpty()
  name!: string;
}


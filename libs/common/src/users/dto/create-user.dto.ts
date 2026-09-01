import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsString, Length } from 'class-validator';

export class CreateUserDto {
  @ApiProperty({
    description: 'Unique username for the account',
    example: 'johndoe',
    minLength: 3,
    maxLength: 20,
  })
  @IsString()
  @IsNotEmpty({ message: 'Username is required.' })
  @Length(3, 20, { message: 'Username must be between 3 and 20 characters long.' })
  @Transform(({ value }: { value: string }) => value?.trim())
  username!: string;

  @ApiProperty({
    description: 'User email address',
    example: 'john.doe@example.com',
  })
  @IsEmail({}, { message: 'Please provide a valid email address.' })
  @IsNotEmpty({ message: 'Email is required.' })
  @Transform(({ value }: { value: string }) => value?.trim().toLowerCase())
  email!: string;

  @ApiProperty({
    description: 'Raw user password',
    example: 'StrongP@ssw0rd2026',
    minLength: 8,
  })
  @IsString()
  @IsNotEmpty({ message: 'Password is required.' })
  @Length(8, 64, { message: 'Password must be between 8 and 64 characters long.' })
  password!: string;
}

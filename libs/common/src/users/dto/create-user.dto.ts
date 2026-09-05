import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsString, Length } from 'class-validator';

export class CreateUserDto {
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

import { PartialType, ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsUUID, IsNotEmpty, ValidateNested, IsObject } from 'class-validator';
import { CreateUserDto } from './create-user.dto';

export class UpdateUserDto extends PartialType(CreateUserDto) {}

export class UpdateUserPayloadDto {
  @ApiProperty({
    description: 'Target user UUID identifier',
    example: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  })
  @IsUUID(4, { message: 'ID must be a valid UUID v4.' })
  @IsNotEmpty()
  id!: string;

  @ApiProperty({
    type: () => UpdateUserDto,
    description: 'Partial user profile update object',
  })
  @ValidateNested()
  @Type(() => UpdateUserDto)
  @IsObject()
  userData!: UpdateUserDto;
}

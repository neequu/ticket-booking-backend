import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose } from 'class-transformer';

@Exclude()
export class UserResponseDto {
  @ApiProperty({
    description: 'Unique user UUID',
    example: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  })
  @Expose()
  id!: string;

  @ApiProperty({
    description: 'Unique username',
    example: 'johndoe',
  })
  @Expose()
  username!: string;

  @ApiProperty({
    description: 'User email address',
    example: 'john.doe@example.com',
  })
  @Expose()
  email!: string;

  @ApiProperty({
    description: 'Account creation timestamp',
    example: '2026-09-01T14:42:27.000Z',
  })
  @Expose()
  createdAt!: Date;

  @ApiProperty({
    description: 'Account last updated timestamp',
    example: '2026-09-01T14:42:27.000Z',
  })
  @Expose()
  updatedAt!: Date;
}

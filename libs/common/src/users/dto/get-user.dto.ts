import { IsUUID } from 'class-validator';

export class GetUserByIdDto {
  @IsUUID('4', { message: 'The organization ID must be a valid UUID v4' })
  id!: string;
}

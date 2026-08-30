import { Type } from 'class-transformer';
import { IsDefined, IsInt, IsNotEmpty, IsString, Length, Min, ValidateNested } from 'class-validator';

export class UpdateUserDto {
  /**
   * Full name of the user
   * @example "John Doe"
   */
  @IsString()
  @IsNotEmpty()
  @Length(3, 20, { message: 'Username must be between 3 and 20 characters long.' })
  name!: string;
}


export class UpdateUserPayloadDto {
  /**
   * The target user identifier to update
   */
  @IsInt()
  @Min(1)
  id!: number;

  /**
   * The partial user updates profile schema object
   */
  @ValidateNested() 
  @Type(() => UpdateUserDto)
  userData!: UpdateUserDto;
}
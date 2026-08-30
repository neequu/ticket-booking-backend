import { IsNotEmpty, IsString, Length } from 'class-validator';



export class CreateUserDto {
  /**
   * Full name of the user
   * @example "tom_york"
   */
  @IsString()
  @IsNotEmpty()
  @Length(3, 20, { message: 'Username must be between 3 and 20 characters long.' })
  name!: string;
}


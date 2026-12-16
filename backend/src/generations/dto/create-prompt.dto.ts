import { IsString, IsNotEmpty, MaxLength } from 'class-validator';

export class CreatePromptDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  idea: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  genre: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  mood: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  instruments: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  vocalStyle: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  tempo: string;
}

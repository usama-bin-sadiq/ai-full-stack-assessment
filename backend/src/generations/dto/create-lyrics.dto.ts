import { IsString, IsNotEmpty, MaxLength } from 'class-validator';

export class CreateLyricsDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  topic: string;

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
  @MaxLength(50)
  language: string;
}

import {
  IsNumber,
  IsString,
  IsEmail,
  IsDate,
  IsArray,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { EducationDTO, WorkExperienceDTO } from './candidate.dto';

export class EducationResponseDTO extends EducationDTO {
  @IsNumber()
  id: number;

  @IsNumber()
  candidateId: number;
}

export class WorkExperienceResponseDTO extends WorkExperienceDTO {
  @IsNumber()
  id: number;

  @IsNumber()
  candidateId: number;
}

export class CandidateResponseDTO {
  @IsNumber()
  id: number;

  @IsString()
  firstName: string;

  @IsString()
  lastName: string;

  @IsEmail()
  email: string;

  @IsString()
  phone: string;

  @IsString()
  address: string;

  @IsString()
  cvFilePath: string;

  @IsDate()
  @Type(() => Date)
  createdAt: Date;

  @IsDate()
  @Type(() => Date)
  updatedAt: Date;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EducationResponseDTO)
  education: EducationResponseDTO[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => WorkExperienceResponseDTO)
  workExperience: WorkExperienceResponseDTO[];
}

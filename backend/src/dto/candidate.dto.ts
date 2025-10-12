import {
  IsString,
  IsEmail,
  Length,
  Matches,
  IsOptional,
  ValidateNested,
  IsArray,
  IsBoolean,
  IsDate,
} from 'class-validator';
import { Type } from 'class-transformer';
import { VALIDATION_RULES } from '../constants/validation';

export class EducationDTO {
  @IsString()
  institution: string;

  @IsString()
  degree: string;

  @IsOptional()
  @IsString()
  fieldOfStudy?: string;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  startDate?: Date;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  endDate?: Date;
}

export class WorkExperienceDTO {
  @IsString()
  company: string;

  @IsString()
  position: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  startDate?: Date;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  endDate?: Date;

  @IsOptional()
  @IsBoolean()
  current?: boolean;
}

export class CreateCandidateDTO {
  @IsString()
  @Length(VALIDATION_RULES.NAME.MIN_LENGTH, VALIDATION_RULES.NAME.MAX_LENGTH, {
    message: `First name must be between ${VALIDATION_RULES.NAME.MIN_LENGTH} and ${VALIDATION_RULES.NAME.MAX_LENGTH} characters`,
  })
  firstName: string;

  @IsString()
  @Length(VALIDATION_RULES.NAME.MIN_LENGTH, VALIDATION_RULES.NAME.MAX_LENGTH, {
    message: `Last name must be between ${VALIDATION_RULES.NAME.MIN_LENGTH} and ${VALIDATION_RULES.NAME.MAX_LENGTH} characters`,
  })
  lastName: string;

  @IsEmail({}, { message: 'Must be a valid email address' })
  email: string;

  @IsString()
  @Matches(VALIDATION_RULES.PHONE_REGEX, {
    message: VALIDATION_RULES.PHONE_ERROR,
  })
  phone: string;

  @IsString()
  @Length(
    VALIDATION_RULES.ADDRESS.MIN_LENGTH,
    VALIDATION_RULES.ADDRESS.MAX_LENGTH,
    {
      message: `Address must be between ${VALIDATION_RULES.ADDRESS.MIN_LENGTH} and ${VALIDATION_RULES.ADDRESS.MAX_LENGTH} characters`,
    },
  )
  address: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EducationDTO)
  education?: EducationDTO[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => WorkExperienceDTO)
  workExperience?: WorkExperienceDTO[];
}

export class UpdateCandidateDTO {
  @IsOptional()
  @IsString()
  @Length(VALIDATION_RULES.NAME.MIN_LENGTH, VALIDATION_RULES.NAME.MAX_LENGTH, {
    message: `First name must be between ${VALIDATION_RULES.NAME.MIN_LENGTH} and ${VALIDATION_RULES.NAME.MAX_LENGTH} characters`,
  })
  firstName?: string;

  @IsOptional()
  @IsString()
  @Length(VALIDATION_RULES.NAME.MIN_LENGTH, VALIDATION_RULES.NAME.MAX_LENGTH, {
    message: `Last name must be between ${VALIDATION_RULES.NAME.MIN_LENGTH} and ${VALIDATION_RULES.NAME.MAX_LENGTH} characters`,
  })
  lastName?: string;

  @IsOptional()
  @IsEmail({}, { message: 'Must be a valid email address' })
  email?: string;

  @IsOptional()
  @IsString()
  @Matches(VALIDATION_RULES.PHONE_REGEX, {
    message: VALIDATION_RULES.PHONE_ERROR,
  })
  phone?: string;

  @IsOptional()
  @IsString()
  @Length(1, VALIDATION_RULES.ADDRESS.MAX_LENGTH, {
    message: `Address must not exceed ${VALIDATION_RULES.ADDRESS.MAX_LENGTH} characters`,
  })
  address?: string;

  @IsOptional()
  @IsString()
  cvFilePath?: string;
}

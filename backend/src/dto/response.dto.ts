import { IsBoolean, IsString, IsOptional, IsArray } from 'class-validator';

export class ApiSuccessResponse<T> {
  @IsBoolean()
  success: boolean = true;

  data: T;
}

export class ApiSuccessListResponse<T> {
  @IsBoolean()
  success: boolean = true;

  data: T[];
}

export class FormattedErrorDetail {
  @IsString()
  field: string;

  @IsArray()
  @IsString({ each: true })
  messages: string[];
}

export class ApiErrorResponse {
  @IsBoolean()
  success: boolean = false;

  @IsString()
  message: string;

  @IsOptional()
  @IsArray()
  errors?: FormattedErrorDetail[];
}

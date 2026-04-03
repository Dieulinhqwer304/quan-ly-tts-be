import { Type } from 'class-transformer';
import { IsNotEmpty, IsNumber, IsOptional, IsString, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SubmitModuleAssessmentDto {
  @ApiProperty()
  @IsUUID()
  moduleId: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  submissionFileUrl?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  submissionLinkUrl?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  submissionDescription?: string;
}

export class ReviewModuleAssessmentDto {
  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  mentorFeedback?: string;

  @ApiProperty({ required: false })
  @Type(() => Number)
  @IsNumber()
  @IsOptional()
  mentorScore?: number;
}

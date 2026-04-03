import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { InterviewStatus, MailDeliveryStatus } from '../../../common/constants/status.enum';

export class CreateInterviewDto {
  @ApiProperty()
  @IsUUID()
  candidateId: string;

  @ApiProperty()
  @IsUUID()
  jobId: string;

  @ApiProperty()
  @IsDateString()
  @IsNotEmpty()
  interviewDate: string;

  @ApiProperty({ example: '14:30' })
  @IsString()
  @IsNotEmpty()
  interviewTime: string;

  @ApiProperty({ default: 45 })
  @IsNumber()
  @IsOptional()
  durationMinutes?: number;

  @ApiProperty({ example: 'online' })
  @IsString()
  @IsNotEmpty()
  format: string;

  @ApiPropertyOptional({ deprecated: true, description: 'Legacy field, no longer used in the new interview scheduler UI' })
  @IsUUID()
  @IsOptional()
  interviewerId?: string;

  @ApiPropertyOptional({ example: 'Google Meet / Tang 3 phong A' })
  @IsString()
  @IsOptional()
  location?: string;

  @ApiPropertyOptional({ example: 'Candidate should prepare portfolio' })
  @IsString()
  @IsOptional()
  notes?: string;
}

export class UpdateInterviewDto extends PartialType(CreateInterviewDto) {
  @ApiPropertyOptional({ enum: InterviewStatus })
  @IsEnum(InterviewStatus)
  @IsOptional()
  status?: InterviewStatus;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  result?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  feedback?: string;
}

export class CreateBatchInterviewDto {
  @ApiProperty({ type: [String] })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayUnique()
  @IsUUID('4', { each: true })
  candidateIds: string[];

  @ApiProperty()
  @IsUUID()
  jobId: string;

  @ApiProperty()
  @IsDateString()
  @IsNotEmpty()
  interviewDate: string;

  @ApiProperty({ example: '13:00' })
  @IsString()
  @IsNotEmpty()
  startTime: string;

  @ApiProperty({ example: 30 })
  @IsNumber()
  intervalMinutes: number;

  @ApiPropertyOptional({ default: 30 })
  @IsNumber()
  @IsOptional()
  durationMinutes?: number;

  @ApiProperty({ example: 'online' })
  @IsString()
  @IsNotEmpty()
  format: string;

  @ApiPropertyOptional({ deprecated: true, description: 'Legacy field, no longer used in the new interview scheduler UI' })
  @IsUUID()
  @IsOptional()
  interviewerId?: string;

  @ApiPropertyOptional({ example: 'Google Meet / Tang 3 phong A' })
  @IsString()
  @IsOptional()
  location?: string;

  @ApiPropertyOptional({ example: 'Please arrive 10 minutes early' })
  @IsString()
  @IsOptional()
  notes?: string;
}

export class InterviewListQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  q?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  candidateId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  jobId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  interviewerId?: string;

  @ApiPropertyOptional({ enum: InterviewStatus })
  @IsOptional()
  @IsEnum(InterviewStatus)
  status?: InterviewStatus;

  @ApiPropertyOptional({ enum: MailDeliveryStatus })
  @IsOptional()
  @IsEnum(MailDeliveryStatus)
  invitationMailStatus?: MailDeliveryStatus;

  @ApiPropertyOptional({ example: '2026-04-02' })
  @IsOptional()
  @IsDateString()
  dateFrom?: string;

  @ApiPropertyOptional({ example: '2026-04-30' })
  @IsOptional()
  @IsDateString()
  dateTo?: string;

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({ default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize?: number;
}

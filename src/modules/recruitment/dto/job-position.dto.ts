import { Transform, Type } from 'class-transformer';
import { IsString, IsNotEmpty, IsNumber, IsOptional, IsEnum, IsDateString, IsUUID, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { JobPositionStatus } from '../../../common/constants/status.enum';

export class CreateJobPositionDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  title: string;

  @ApiProperty()
  @Transform(({ value, obj }) => value ?? obj.planId ?? obj.campaignId)
  @IsUUID()
  recruitmentPlanId: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  department?: string;

  @ApiProperty()
  @Transform(({ value, obj }) => value ?? obj.targetCount ?? obj.count)
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @IsNotEmpty()
  requiredQuantity: number;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  requirements?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  benefits?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  location?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  salaryRange?: string;

  @ApiProperty({ required: false })
  @IsDateString()
  @IsOptional()
  deadline?: string;

  @ApiProperty({ enum: JobPositionStatus, required: false })
  @IsEnum(JobPositionStatus)
  @IsOptional()
  status?: JobPositionStatus;

  @ApiPropertyOptional({ deprecated: true })
  @Type(() => Number)
  @IsNumber()
  @IsOptional()
  targetCount?: number;

  @ApiPropertyOptional({ deprecated: true })
  @Type(() => Number)
  @IsNumber()
  @IsOptional()
  count?: number;

  @ApiPropertyOptional({ deprecated: true })
  @IsUUID()
  @IsOptional()
  planId?: string;

  @ApiPropertyOptional({ deprecated: true })
  @IsUUID()
  @IsOptional()
  campaignId?: string;
}

export class UpdateJobPositionDto extends PartialType(CreateJobPositionDto) {}

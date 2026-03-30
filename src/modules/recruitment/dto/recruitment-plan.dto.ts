import { Transform, Type } from 'class-transformer';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsDateString,
  IsArray,
  ValidateNested,
  IsNumber,
  Min,
  IsIn,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { RecruitmentPlanStatus } from '../../../common/constants/status.enum';

export class RecruitmentPlanPositionDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  title: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  department?: string;

  @ApiPropertyOptional()
  @Transform(({ value, obj }) => value ?? obj.count ?? obj.targetCount)
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @IsOptional()
  requiredQuantity?: number;

  @ApiPropertyOptional({ deprecated: true })
  @Type(() => Number)
  @IsNumber()
  @IsOptional()
  count?: number;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  requirements?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  benefits?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  location?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  salaryRange?: string;

  @ApiPropertyOptional()
  @IsDateString()
  @IsOptional()
  deadline?: string;
}

export class CreateRecruitmentPlanDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  batch: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  department: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty()
  @IsDateString()
  @IsNotEmpty()
  startDate: string;

  @ApiProperty()
  @IsDateString()
  @IsNotEmpty()
  endDate: string;

  @ApiPropertyOptional({ type: () => [RecruitmentPlanPositionDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RecruitmentPlanPositionDto)
  @IsOptional()
  positions?: RecruitmentPlanPositionDto[];

  @ApiPropertyOptional({ type: () => [RecruitmentPlanPositionDto], deprecated: true })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RecruitmentPlanPositionDto)
  @IsOptional()
  jobPositions?: RecruitmentPlanPositionDto[];

  @ApiPropertyOptional({ enum: ['High', 'Normal', 'Low'] })
  @IsString()
  @IsIn(['High', 'Normal', 'Low'])
  @IsOptional()
  priority?: 'High' | 'Normal' | 'Low';

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  hr?: string;
}

export class UpdateRecruitmentPlanDto extends CreateRecruitmentPlanDto {
  @ApiProperty({ enum: RecruitmentPlanStatus, required: false })
  @IsEnum(RecruitmentPlanStatus)
  @IsOptional()
  status?: RecruitmentPlanStatus;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  rejectionReason?: string;
}

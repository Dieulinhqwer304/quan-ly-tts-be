import { IsString, IsNotEmpty, IsOptional, IsEnum, IsDateString, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { OnboardingStatus } from '../../../common/constants/status.enum';

export class CreateOnboardingDto {
  @ApiProperty()
  @IsUUID()
  candidateId: string;

  @ApiProperty()
  @IsDateString()
  startDate: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  notes?: string;
}

export class UpdateOnboardingDto extends CreateOnboardingDto {
  @ApiProperty({ enum: OnboardingStatus, required: false })
  @IsEnum(OnboardingStatus)
  @IsOptional()
  status?: OnboardingStatus;

  @ApiProperty({ required: false })
  @IsDateString()
  @IsOptional()
  completedDate?: string;
}

export class CreateOnboardingStepDto {
  @ApiProperty()
  @IsUUID()
  onboardingId: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ default: 0 })
  orderIndex: number;
}

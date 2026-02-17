import { IsString, IsNotEmpty, IsNumber, IsOptional, IsEnum, IsDateString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { MentorRequestStatus } from '../../../common/constants/status.enum';

export class CreateMentorRequestDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  department: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  position: string;

  @ApiProperty()
  @IsNumber()
  quantity: number;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  requiredSkills?: string;

  @ApiProperty({ required: false })
  @IsDateString()
  @IsOptional()
  expectedStartDate?: string;

  @ApiProperty({ required: false, default: 'medium' })
  @IsString()
  @IsOptional()
  priority?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  notes?: string;
}

export class UpdateMentorRequestDto extends CreateMentorRequestDto {
  @ApiProperty({ enum: MentorRequestStatus, required: false })
  @IsEnum(MentorRequestStatus)
  @IsOptional()
  status?: MentorRequestStatus;
}

import { Transform } from 'class-transformer';
import { IsString, IsNotEmpty, IsOptional, IsEnum, IsEmail, IsArray, IsUUID, IsNumber, Matches } from 'class-validator';
import { ApiProperty, PartialType } from '@nestjs/swagger';
import { CandidateStatus } from '../../../common/constants/status.enum';

export class CreateCandidateDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  fullName: string;

  @ApiProperty()
  @IsEmail()
  email: string;

  @ApiProperty({ example: '0912345678' })
  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => (typeof value === 'string' ? value.replace(/\D/g, '').trim() : value))
  @Matches(/^\d{10}$/, { message: 'So dien thoai phai gom dung 10 chu so' })
  phone: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  location?: string;

  @ApiProperty()
  @IsUUID()
  jobId: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  resumeUrl?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  experience?: string;

  @ApiProperty({ required: false })
  @IsArray()
  @IsOptional()
  skills?: string[];
}

export class UpdateCandidateDto extends PartialType(CreateCandidateDto) {
  @ApiProperty({ enum: CandidateStatus, required: false })
  @IsEnum(CandidateStatus)
  @IsOptional()
  status?: CandidateStatus;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsOptional()
  matchScore?: number;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  rejectionReason?: string;
}

export class ConvertCandidateToInternDto {
  @ApiProperty()
  @IsUUID()
  mentorId: string;

  @ApiProperty({ required: false })
  @IsUUID()
  @IsOptional()
  learningPathId?: string;
}

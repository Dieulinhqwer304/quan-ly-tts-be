import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';

export class BatchMailRecipientDto {
  @ApiProperty({ example: 'candidate@gmail.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'Nguyen Van A' })
  @IsString()
  @IsNotEmpty()
  fullName: string;

  @ApiPropertyOptional({ example: '08:00 25/02/2025' })
  @IsOptional()
  @IsString()
  interviewTime?: string;

  @ApiPropertyOptional({ example: 'Van phong Cong ty' })
  @IsOptional()
  @IsString()
  location?: string;

  [key: string]: string | undefined;
}

export class DirectMailRecipientDto extends BatchMailRecipientDto {
  @ApiProperty({ example: '<p>Hello candidate</p>' })
  @IsString()
  @IsNotEmpty()
  htmlBody: string;

  @ApiPropertyOptional({ example: 'Nguyen Van A' })
  @IsOptional()
  @IsString()
  candidateName?: string;

  @ApiPropertyOptional({ example: 'Business Analyst' })
  @IsOptional()
  @IsString()
  role?: string;

  @ApiPropertyOptional({ example: 'IT Department' })
  @IsOptional()
  @IsString()
  department?: string;

  @ApiPropertyOptional({ example: '25/02/2025' })
  @IsOptional()
  @IsString()
  interviewDate?: string;

  @ApiPropertyOptional({ example: 'https://meet.google.com/abc-defg-hij' })
  @IsOptional()
  @IsString()
  locationLink?: string;

  @ApiPropertyOptional({ example: 'Tran Van B' })
  @IsOptional()
  @IsString()
  interviewerName?: string;
}

export class SendBatchMailDto {
  @ApiProperty({ example: 'interview_invitation' })
  @IsString()
  @IsNotEmpty()
  templateCode: string;

  @ApiProperty({ type: [BatchMailRecipientDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => BatchMailRecipientDto)
  recipients: BatchMailRecipientDto[];
}

export class SendDirectMailDto {
  @ApiProperty({ example: 'Thu moi phong van - Business Analyst' })
  @IsString()
  @IsNotEmpty()
  subject: string;

  @ApiPropertyOptional({ example: 'interview' })
  @IsOptional()
  @IsString()
  mailType?: string;

  @ApiProperty({ type: [DirectMailRecipientDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => DirectMailRecipientDto)
  recipients: DirectMailRecipientDto[];
}

export class InterviewMailSelectionDto {
  @ApiProperty({ type: [String] })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayUnique()
  @IsUUID('4', { each: true })
  interviewIds: string[];
}

export class SendInterviewInvitationDto extends InterviewMailSelectionDto {
  @ApiPropertyOptional({ example: 'Thu moi phong van - {{jobTitle}}' })
  @IsOptional()
  @IsString()
  subject?: string;

  @ApiPropertyOptional({ example: 'Phong HR se lien he neu can doi lich.' })
  @IsOptional()
  @IsString()
  introMessage?: string;
}

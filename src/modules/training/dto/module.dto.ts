import { IsString, IsNotEmpty, IsOptional, IsNumber, IsBoolean, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateModuleDto {
  @ApiProperty()
  @IsUUID()
  learningPathId: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty()
  @IsNumber()
  orderIndex: number;

  @ApiProperty({ required: false, default: 80 })
  @IsNumber()
  @IsOptional()
  passingScore?: number;

  @ApiProperty({ required: false, default: true })
  @IsBoolean()
  @IsOptional()
  isRequired?: boolean;
}

export class UpdateModuleDto extends CreateModuleDto {
  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  status?: string;
}

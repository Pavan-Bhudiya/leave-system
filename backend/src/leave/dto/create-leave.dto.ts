import { IsDateString, IsString, IsOptional, IsEnum } from 'class-validator';

export type LeaveType = 'VACATION' | 'SICK' | 'PERSONAL' | 'UNPAID';

export class CreateLeaveDto {
  @IsDateString()
  startDate!: string;

  @IsDateString()
  endDate!: string;

  @IsString()
  reason!: string;

  @IsOptional()
  @IsEnum(['VACATION', 'SICK', 'PERSONAL', 'UNPAID'])
  type?: LeaveType;
}
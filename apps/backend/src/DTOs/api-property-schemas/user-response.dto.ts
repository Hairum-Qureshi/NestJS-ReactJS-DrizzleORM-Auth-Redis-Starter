import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class UserResponseDto {
  @ApiProperty({
    description: 'User ID',
    example: '9zbo3ag6xz2may2',
  })
  @IsString()
  id!: string;

  @ApiProperty({
    description: 'User first name',
    example: 'John',
  })
  @IsString()
  first_name!: string;

  @ApiProperty({
    description: 'User last name',
    example: 'Doe',
  })
  @IsString()
  last_name!: string;

  @ApiProperty({
    description: 'User email',
    example: 'user@example.com',
  })
  @IsString()
  email!: string;

  @ApiProperty({
    description: 'User profile picture URL',
    example: 'https://example.com/profile.jpg',
  })
  @IsString()
  profile_picture!: string;

  @ApiProperty({
    description: 'Created at timestamp',
    example: '2024-06-01T12:00:00Z',
  })
  @IsString()
  created_at!: string;

  @ApiProperty({
    description: 'Updated at timestamp',
    example: '2024-06-01T12:00:00Z',
  })
  @IsString()
  updated_at!: string;
}

import {
  IsString,
  MinLength,
  Validate,
  ValidationArguments,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

@ValidatorConstraint({ name: 'resetPasswordMatch', async: false })
class ResetPasswordMatchConstraint implements ValidatorConstraintInterface {
  validate(_: string, args: ValidationArguments) {
    const obj = args.object as ResetPasswordDto;
    return obj.password === obj.confirmPassword;
  }

  defaultMessage() {
    return 'passwords do not match';
  }
}

export class ResetPasswordDto {
  @IsString()
  @MinLength(1)
  token: string;

  @IsString()
  @MinLength(8)
  password: string;

  @IsString()
  @Validate(ResetPasswordMatchConstraint)
  confirmPassword: string;
}

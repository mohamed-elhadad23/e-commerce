import {
    registerDecorator,
    ValidationOptions,
    ValidatorConstraint,
    ValidatorConstraintInterface,
    ValidationArguments,
} from 'class-validator';

@ValidatorConstraint({name:'match-Passwords',async:false})
export class IsMatchPasswordConstraint implements ValidatorConstraintInterface {
    validate(value: any, args: ValidationArguments) {
        return true; // Add implementation if needed
    }
    
    defaultMessage(validationArguments?: ValidationArguments): string {
        return "passwords do not match"
    }
}

export function IsMatchPassword(
    matchWith: string,
    validationOptions?: ValidationOptions,
) {
    return function(object: Object, propertyName: string) {
        registerDecorator({
            target: object.constructor,
            propertyName: propertyName,
            options: validationOptions,
            constraints: [matchWith],
            validator: {
                validate(value: string, args: ValidationArguments) {
                    console.log({value, args});
                    return args.object[args.constraints[0]] === value;
                }
            }
        })
    }
}

import * as yup from 'yup';
import type { CreateUserFormState } from '../types/user';
import { validationMessage } from '@/helpers/validationMessage';
import { validationRegEx } from '@/helpers/validationRegEx';

export const userStatusColors: Record<string, string> = {
	active: 'bg-green-50 text-green-500',
	pending: 'bg-orange-50 text-orange-500',
	inactive: 'bg-red-50 text-red-500',
	disabled: 'bg-gray-50 text-gray-500',
	suspended: 'bg-yellow-50 text-yellow-600',
};

export const createUserFormDefault: CreateUserFormState = {
	email: '',
	roleIds: [],
};

export const createUserFormSchema = yup.object<CreateUserFormState>().shape({
	email: yup
		.string()
		.matches(validationRegEx.emailFormat, validationMessage.emailIsInvalid)
		.required(validationMessage.emailIsRequired),
	roleIds: yup.array().min(1, validationMessage.rolesIsRequired),
});

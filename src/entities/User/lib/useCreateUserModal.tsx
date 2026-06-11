import { useEffect, useState } from 'react';
import type { CreateUserFormState } from '../types/user';
import { useRoles } from '@/entities/UserRole/service/userRoleService';
import { useCreateUserService } from '../service/createUserService';
import toast from '@/components/ui/toast'
import Notification from '@/components/ui/Notification'

import { createSelectOptions } from '@/helpers/helpers';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { z } from "zod";
import { zodResolver } from '@hookform/resolvers/zod';
import { errorHandler } from '@/helpers/errorHandler';


const createUserFormSchema = z.object({
	email: z.string()
		.min(1, {
			message: "Trường bắt buộc",
		})
		.email({
			message: "Email không hợp lệ"
		}),
	refId: z.string()
		.optional(),
	roleIds: z.array(z.string()).nonempty("Trường bắt buộc"),
});

export const useCreateUserModal = () => {

	const createUserForm = useForm<z.infer<typeof createUserFormSchema>>({
		resolver: zodResolver(createUserFormSchema),
		defaultValues: {
			email: "",
			refId: "",
			roleIds: []
		},
	});

	const [isOpendCreateUserModal, setIsOpendCreateUserModal] = useState<boolean>(false);
	const onOpenCreateUserModalChange = (isOpend: boolean) => {
		createUserForm.reset();   // clear here
		setIsOpendCreateUserModal(isOpend);
	}

	const { data: rolesData, isLoading: isLoadingRoles } = useRoles();
	const {
		mutateAsync,
		isPending: isPendingCreate,
		isSuccess: isSuccessCreate,
	} = useCreateUserService();

	const isLoading = isLoadingRoles || isPendingCreate;

	useEffect(() => {
		if (isSuccessCreate) {
			toast.push(
				<Notification
					title={"Thành công"}
					type={'success'}
				>
					Người dùng đã được thêm thành công
				</Notification>
			)
		}
	}, [isSuccessCreate]);

	const submitForm: SubmitHandler<CreateUserFormState> = async (
		values,
	) => {
		try {
			await mutateAsync(values);
		} catch (error) {
			errorHandler(error);
		} finally {
			setIsOpendCreateUserModal(false);
		}
	};

	const rolesOptions = createSelectOptions(rolesData);


	return {
		createUserForm,
		rolesOptions,
		isLoading,
		submitForm,
		isOpendCreateUserModal,
		setIsOpendCreateUserModal,
		onOpenCreateUserModalChange,
	};
};

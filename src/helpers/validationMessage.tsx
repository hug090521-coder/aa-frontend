// import { i18n } from '@/shared/i18n/i18n';

import i18n from "@/locales";

type ValidationMessages = Record<string, string>;

const validationMessage: ValidationMessages = {};

const updateTranslations = () => {
	validationMessage.emailIsInvalid = i18n.t('validation.emailIsInvalid');
	validationMessage.emailIsRequired = i18n.t('validation.emailIsRequired');
	validationMessage.rolesIsRequired = i18n.t('validation.rolesIsRequired');
	validationMessage.isRequiredField = i18n.t('validation.isRequiredField');
	validationMessage.invalidKeyword = i18n.t('validation.invalidKeyword');
};

if (i18n.isInitialized) {
	updateTranslations();
}

i18n.on('languageChanged', () => {
	updateTranslations();
});

i18n.on('loaded', () => {
	updateTranslations();
});

const getValidationMessages = () => ({
	emailIsInvalid: i18n.t('validation.emailIsInvalid'),
	emailIsRequired: i18n.t('validation.emailIsRequired'),
	rolesIsRequired: i18n.t('validation.rolesIsRequired'),
	isRequiredField: i18n.t('validation.isRequiredField'),
	invalidKeyword: i18n.t('validation.invalidKeyword'),
});

export { validationMessage, getValidationMessages };

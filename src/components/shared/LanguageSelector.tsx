import React, { useEffect } from 'react'
import Select from '@/components/ui/Select'
import useTranslation from '@/utils/hooks/useTranslation'
import { useLocaleStore } from '@/store/localeStore'
import { HiGlobeAlt } from 'react-icons/hi'

interface LanguageOption {
    value: string
    label: string
    flag: string
}

const languageOptions: LanguageOption[] = [
    {
        value: 'en',
        label: 'English',
        flag: '🇺🇸'
    },
    {
        value: 'vi',
        label: 'Tiếng Việt',
        flag: '🇻🇳'
    },
    {
        value: 'ja',
        label: '日本語',
        flag: '🇯🇵'
    }
]

interface LanguageSelectorProps {
    className?: string
    showLabel?: boolean
    size?: 'sm' | 'md' | 'lg'
}

const LanguageSelector: React.FC<LanguageSelectorProps> = ({ 
    className = '', 
    showLabel = true,
    size = 'md'
}) => {
    const { t, i18n } = useTranslation()
    const { currentLang, setLang } = useLocaleStore()

    // Sync the current language with i18n when component mounts
    useEffect(() => {
        if (i18n && typeof i18n !== 'string' && currentLang && i18n.language !== currentLang) {
            i18n.changeLanguage(currentLang)
        }
    }, [currentLang, i18n])

    const handleLanguageChange = (option: LanguageOption | null) => {
        if (option) {
            setLang(option.value)
        }
    }

    const currentOption = languageOptions.find(option => option.value === currentLang) || languageOptions[0]

    const formatOptionLabel = (option: LanguageOption) => (
        <div className="flex items-center gap-2">
            <span className="text-lg">{option.flag}</span>
            <span>{option.label}</span>
        </div>
    )

    return (
        <div className={`language-selector ${className}`}>
            {showLabel && (
                <label className="flex items-center gap-2 mb-2 text-sm font-medium">
                    <HiGlobeAlt className="text-base" />
                    {t('auth.signIn.languageSelector.label')}
                </label>
            )}
            <Select
                value={currentOption}
                options={languageOptions}
                onChange={handleLanguageChange}
                formatOptionLabel={formatOptionLabel}
                placeholder={t('auth.signIn.languageSelector.placeholder')}
                size={size}
                className="min-w-40"
                isSearchable={false}
                isClearable={false}
            />
        </div>
    )
}

export default LanguageSelector

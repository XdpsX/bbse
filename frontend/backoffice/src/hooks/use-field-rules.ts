import { useTranslation } from 'react-i18next'

/** Checks that several forms share. The API checks the same things again. */
export function useFieldRules() {
  const { t } = useTranslation()
  return {
    notBlank: (value: string) => value.trim() !== '' || t('validation.NOT_BLANK'),
    maxLength: (max: number) => ({ value: max, message: t('validation.SIZE', { max }) }),
  }
}

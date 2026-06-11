import useTranslation from "@/utils/hooks/useTranslation";
import { DatePickerRange } from "@/components/shadcn/date-picker-range";

function ConfigKeywordsAction() {
  const { t } = useTranslation();

  return (
    <div className="flex items-center gap-2">
      <DatePickerRange
        placeholder={t(
          "common.datePickerRangePlaceholder"
        )}
      />
    </div>
  );
}

export default ConfigKeywordsAction;

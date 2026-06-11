import { useTranslation } from "react-i18next";
import { MdFemale, MdMale } from "react-icons/md";

type Props = {
  gender: string; //"male" | "female" | "other";
};
function GenderCustomerView({ gender }: Props) {
  const { t } = useTranslation();

  if (!["male", "female"].includes(gender)) {
    return <>N/A</>
  }

  const Icon = gender === "male" ? MdMale : MdFemale;

  return (
    <div className="flex items-center justify-start gap-1.5">
      <span className="text-xs">{t(`common.gender.${gender}`)}</span>
      <Icon className="text-gray-400 size-5" />
    </div>
  );
}

export default GenderCustomerView;

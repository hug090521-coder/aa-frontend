import MultipleSelector, {
  type Option,
} from "@/components/shadcn/multiple-selector";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/shadcn/select";
import { memo } from "react";

export type FilterManagementType = {
  multiple?: boolean;
  defaultValue?: string;
  value: any;
  selectTriggerNode?: React.ReactNode;
  placeholder?: string;
  filterList: {
    label: string;
    value: string;
  }[];
  onFilterChange?: (value: string) => void;
  onFilterListChange?: (value: Option[]) => void;
};

type FilterManagementProps = {
  filterData: FilterManagementType[];
};

function FilterManagement({ filterData }: FilterManagementProps) {
  return (
    <>
      {filterData.map((filter, index) => {
        const {
          multiple,
          defaultValue,
          value,
          selectTriggerNode,
          placeholder,
          filterList,
          onFilterChange,
          onFilterListChange,
        } = filter;
        if (multiple) {
          return (
            <MultipleSelector
              key={index}
              className="!min-h-9"
              defaultOptions={filterList}
              value={value}
              placeholder={placeholder}
              onChange={onFilterListChange}
            />
          );
        }
        return (
          <Select
            key={index}
            defaultValue={defaultValue}
            value={value}
            onValueChange={onFilterChange}
          >
            <SelectTrigger className="bg-white">
              <SelectValue>{selectTriggerNode}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {filterList.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );
      })}
    </>
  );
}

export default memo(FilterManagement);

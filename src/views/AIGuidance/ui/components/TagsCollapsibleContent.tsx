import { TableCell, TableRow } from "@/components/shadcn/table";
import TagItem from "./TagItem";
import type { Row } from "@tanstack/react-table";

type TagsCollapsibleContentProps = {
  row: Row<AiGuidanceTable>;
  totalColumns: number;
};

const TagsCollapsibleContent = ({
  row,
  totalColumns,
}: TagsCollapsibleContentProps) => {
  return (
    <TableRow>
      <TableCell colSpan={totalColumns}>
        <div className="w-full flex flex-col gap-2">
          {row.original.tags.map((tag) => (
            <TagItem tag={tag} key={tag.id} />
          ))}
        </div>
      </TableCell>
    </TableRow>
  );
};

export default TagsCollapsibleContent;

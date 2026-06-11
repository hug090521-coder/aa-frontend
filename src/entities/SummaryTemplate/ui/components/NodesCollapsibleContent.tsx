import { type Row } from "@tanstack/react-table"
import type { SummaryTemplate } from "../../types";
import { TableCell, TableRow } from "@/components/shadcn/table-custom";
import { HiOutlineArrowRight } from "react-icons/hi2";

type NodesCollapsibleContentProps = {
    row: Row<SummaryTemplate>
    totalColumns: number
}

export const NodesCollapsibleContent = ({
    row,
    totalColumns,
}: NodesCollapsibleContentProps
) => {

    if (!row.original?.nodes || row.original.nodes?.length === 0) {
        return <></>
    }

    return (
        <TableRow className="border-0">
            <TableCell
                colSpan={totalColumns}
            >
                <div className="w-full flex flex-col border border-gray-200 rounded-md p-2.5 gap-2">
                    {row.original.nodes.map((node, index) => (
                        <NodeNameItem
                            name={node.name}
                            index={index}
                        />
                    ))}
                </div>
            </TableCell>
        </TableRow>

    );
};

type NodeNameItemProps = {
    name: string
    index: number
}
const NodeNameItem = ({ name, index }: NodeNameItemProps) => {

    return (
        <div className="w-full border border-gray-200 rounded-md p-2 flex items-center justify-start gap-4">
            <HiOutlineArrowRight />
            <p className="flex gap-1">
                <span className="text-gray-600">{index + 1}.</span>
                <span>{name}</span>
            </p>
        </div>
    );
};

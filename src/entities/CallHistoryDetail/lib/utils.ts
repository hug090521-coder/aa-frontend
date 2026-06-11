import { NODE_TYPE } from "@/components/cm-working/transcriptions/types";

type NodeData = {
  nodeName: string;
  display?: string;
  type: string;
  newGroundTruth?: string;
  rawGroundTruth?: string;
};

// Node ý chính ko đánh số, các node khác thì đánh số thứ tự
export function getNodeIndexDisplay(
  summaryNodes: any[],
  index: number
): string {
  const haveNodeMain = summaryNodes.some(node => node.type === NODE_TYPE.MAIN);
  if (haveNodeMain) {
    return (summaryNodes[index]?.type === NODE_TYPE.MAIN ? '' : `${index}. `)
  }
  return `${index + 1}. `;
}

export function generateNodeListText<T extends NodeData>(
  data: T[] = [],
  getText: (item: T, index: number) => string | undefined
): string {
  return data
    .map((item, index) => {
      const content = getText(item, index)?.trim();
      // if (!content) return null;
      const indexDisplay = getNodeIndexDisplay(data, index);
      return `${indexDisplay}${item.nodeName}:\n${content}`;
    })
    .filter(Boolean)
    .join('\n\n');
}

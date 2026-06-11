import { Skeleton } from "@/components/shadcn/skeleton";

function SkeletonCard() {
  return (
    <div className="h-[308px] col-span-1">
      <div className="h-[54px] p-3">
        <Skeleton className="w-full h-full bg-gray-100" />
      </div>
      <div className="p-4 h-[calc(100%-54px)]">
        <div className="flex items-center justify-between pb-2">
          <div className="flex items-center gap-2">
            <Skeleton className="w-[44px] h-[44px] rounded-full bg-gray-100" />
            <div className="space-y-1">
              <Skeleton className="w-[50px] h-5 rounded-full bg-gray-100" />
              <Skeleton className="w-20 h-5 rounded-full bg-gray-100" />
            </div>
          </div>
          <Skeleton className="w-20 h-[44px] rounded-full bg-gray-100" />
        </div>
        <div className="h-[calc(100%-44px)] pt-4">
          <Skeleton className="w-full h-full bg-gray-100" />
        </div>
      </div>
    </div>
  );
}

export default SkeletonCard;
